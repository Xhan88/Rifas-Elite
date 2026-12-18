import { useCallback, useEffect, useRef, useState } from 'react';
import {
  INITIAL_EVENT,
  INITIAL_PARTICIPANTS,
  INITIAL_RESERVATIONS,
  generateTickets
} from '../data/mockData';
import { supabase } from '../lib/supabase';
import {
  AuditLog,
  Participant,
  RaffleEvent,
  Reservation,
  Ticket,
  WhatsappLog
} from '../types/raffle';

export interface DepositAccount {
  id: string;
  bank: string;
  holderName: string;
  accountNumber: string;
  active: boolean;
}

export type ReservationWithReceipt = Reservation & {
  receiptImageUrl?: string;
};

const THREE_HOURS_MS = 3 * 60 * 60 * 1000;

const DEFAULT_DEPOSIT_ACCOUNTS: DepositAccount[] = [
  {
    id: 'CTA-01',
    bank: 'BBVA México (SPEI)',
    holderName: 'Promociones y Sorteos Élite S.A. de C.V.',
    accountNumber: '012 320 01589423109 8',
    active: true
  },
  {
    id: 'CTA-02',
    bank: 'Spin by OXXO',
    holderName: 'Christian Martínez',
    accountNumber: '4217 4700 8821 9043',
    active: true
  }
];

function normalizePhone10(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  return digits.length > 10 ? digits.slice(-10) : digits;
}

function mapEventFromDb(row: any): RaffleEvent {
  return {
    id: row.id,
    title: row.title,
    subtitle: row.subtitle,
    ticketPrice: row.ticket_price,
    totalTickets: row.total_tickets,
    digits: row.digits ?? 4,
    heroImage: row.hero_image ?? '',
    prizeImages: row.prize_images ?? [],
    prizesDescription: row.prizes_description ?? [],
    status: row.status,
    winningNumber: row.winning_number ?? undefined,
    winnerWhatsapp: row.winner_whatsapp ?? undefined,
    finishedAt: row.finished_at ?? undefined
  };
}

function mapEventToDb(ev: RaffleEvent) {
  return {
    id: ev.id,
    title: ev.title,
    subtitle: ev.subtitle,
    ticket_price: ev.ticketPrice,
    total_tickets: ev.totalTickets,
    digits: ev.digits,
    hero_image: ev.heroImage,
    prize_images: ev.prizeImages,
    prizes_description: ev.prizesDescription,
    status: ev.status,
    winning_number: ev.winningNumber ?? null,
    winner_whatsapp: ev.winnerWhatsapp ?? null,
    finished_at: ev.finishedAt ?? null
  };
}

function mapReservationFromDb(row: any): ReservationWithReceipt {
  return {
    id: row.id,
    eventId: row.event_id,
    participantWhatsapp: row.participant_whatsapp,
    ticketNumbers: row.ticket_numbers ?? [],
    totalAmount: row.total_amount,
    createdAt: Number(row.created_at),
    expiresAt: Number(row.expires_at),
    status: row.status,
    paymentMethod: row.payment_method ?? undefined,
    receiptFileName: row.receipt_file_name ?? undefined,
    receiptImageUrl: row.receipt_image_url ?? undefined,
    receiptUploadedAt: row.receipt_uploaded_at ?? undefined,
    rejectionReason: row.rejection_reason ?? undefined
  };
}

function mapReservationToDb(res: ReservationWithReceipt) {
  return {
    id: res.id,
    event_id: res.eventId,
    participant_whatsapp: res.participantWhatsapp,
    ticket_numbers: res.ticketNumbers,
    total_amount: res.totalAmount,
    created_at: res.createdAt,
    expires_at: res.expiresAt,
    status: res.status,
    payment_method: res.paymentMethod ?? null,
    receipt_file_name: res.receiptFileName ?? null,
    receipt_image_url: res.receiptImageUrl ?? null,
    receipt_uploaded_at: res.receiptUploadedAt ?? null,
    rejection_reason: res.rejectionReason ?? null
  };
}

export function useRaffleStore() {
  const [events, setEvents] = useState<RaffleEvent[]>([INITIAL_EVENT]);
  const [activeEventId, setActiveEventIdState] = useState<string>(INITIAL_EVENT.id);
  const [ticketsByEvent, setTicketsByEvent] = useState<Record<string, Ticket[]>>({
    [INITIAL_EVENT.id]: generateTickets(INITIAL_EVENT.totalTickets, INITIAL_EVENT.digits)
  });
  const [depositAccounts, setDepositAccounts] = useState<DepositAccount[]>(DEFAULT_DEPOSIT_ACCOUNTS);
  const [participants, setParticipants] = useState<Record<string, Participant>>(INITIAL_PARTICIPANTS);
  const [reservations, setReservations] = useState<ReservationWithReceipt[]>(INITIAL_RESERVATIONS);
  const [whatsappLogs, setWhatsappLogs] = useState<WhatsappLog[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([
    {
      id: 'AUD-01',
      actor: 'Admin Principal',
      action: 'PUBLICACION_EVENTO',
      details: 'Evento EVT-2026-01 publicado directamente sin borrador.',
      timestamp: '2026-11-25 09:00:00'
    }
  ]);

  const activeEvent = events.find((e) => e.id === activeEventId) || events[0];
  const activeTickets = ticketsByEvent[activeEvent.id] || [];

  const reservationsRef = useRef(reservations);
  reservationsRef.current = reservations;
  const activeEventRef = useRef(activeEvent);
  activeEventRef.current = activeEvent;

  const loadEventScopedData = useCallback(async (eventId: string, eventMeta?: RaffleEvent) => {
    const { data: dbTickets, error: tErr } = await supabase
      .from('tickets')
      .select('*')
      .eq('event_id', eventId);

    if (tErr) {
      console.error('Error cargando boletos:', tErr);
    } else if (dbTickets && dbTickets.length > 0) {
      const sorted = [...dbTickets].sort((a, b) => a.number.localeCompare(b.number));
      setTicketsByEvent((prev) => ({
        ...prev,
        [eventId]: sorted.map((t) => ({
          number: t.number,
          status: t.status,
          reservationId: t.reservation_id ?? undefined
        }))
      }));
    } else if (eventMeta) {
      setTicketsByEvent((prev) => ({
        ...prev,
        [eventId]: generateTickets(eventMeta.totalTickets, eventMeta.digits)
      }));
    }

    const { data: dbReservations, error: rErr } = await supabase
      .from('reservations')
      .select('*')
      .eq('event_id', eventId)
      .order('created_at', { ascending: false });

    if (rErr) {
      console.error('Error cargando reservas:', rErr);
    } else {
      setReservations((dbReservations ?? []).map(mapReservationFromDb));
    }
  }, []);

  const setActiveEventId = useCallback(
    async (eventId: string) => {
      setActiveEventIdState(eventId);
      const ev = events.find((e) => e.id === eventId);
      await loadEventScopedData(eventId, ev);
    },
    [events, loadEventScopedData]
  );

  const loadAllFromSupabase = useCallback(async () => {
    try {
      const { data: dbEvents, error: evErr } = await supabase
        .from('events')
        .select('*');

      if (evErr) throw evErr;

      if (!dbEvents || dbEvents.length === 0) {
        const seedTickets = generateTickets(INITIAL_EVENT.totalTickets, INITIAL_EVENT.digits);
        await supabase.from('events').upsert(mapEventToDb(INITIAL_EVENT));
        await supabase.from('tickets').upsert(
          seedTickets.map((t) => ({
            event_id: INITIAL_EVENT.id,
            number: t.number,
            status: t.status,
            reservation_id: null
          }))
        );
        await supabase.from('deposit_accounts').upsert(
          DEFAULT_DEPOSIT_ACCOUNTS.map((a) => ({
            id: a.id,
            bank: a.bank,
            holder_name: a.holderName,
            account_number: a.accountNumber,
            active: a.active
          }))
        );
        setEvents([INITIAL_EVENT]);
        setActiveEventIdState(INITIAL_EVENT.id);
        setTicketsByEvent({ [INITIAL_EVENT.id]: seedTickets });
        return;
      }

      const mappedEvents = dbEvents.map(mapEventFromDb);
      setEvents(mappedEvents);

      const currentActive =
        mappedEvents.find((e) => e.status === 'ACTIVE') ||
        mappedEvents[mappedEvents.length - 1] ||
        mappedEvents[0];

      setActiveEventIdState(currentActive.id);
      await loadEventScopedData(currentActive.id, currentActive);

      const { data: dbParticipants } = await supabase.from('participants').select('*');
      if (dbParticipants) {
        const mapP: Record<string, Participant> = {};
        for (const p of dbParticipants) {
          const key = normalizePhone10(p.whatsapp) || p.whatsapp;
          mapP[key] = {
            whatsapp: key,
            firstName: p.first_name,
            lastName: p.last_name,
            state: p.state,
            registeredAt: p.registered_at
          };
        }
        setParticipants(mapP);
      }

      const { data: dbAccounts } = await supabase.from('deposit_accounts').select('*');
      if (dbAccounts && dbAccounts.length > 0) {
        setDepositAccounts(
          dbAccounts.map((a) => ({
            id: a.id,
            bank: a.bank,
            holderName: a.holder_name,
            accountNumber: a.account_number,
            active: a.active
          }))
        );
      }

      const { data: dbAudit } = await supabase
        .from('audit_logs')
        .select('*')
        .limit(50);

      if (dbAudit && dbAudit.length > 0) {
        setAuditLogs(
          dbAudit.map((l) => ({
            id: l.id,
            actor: l.actor,
            action: l.action,
            details: l.details,
            timestamp: l.timestamp
          }))
        );
      }

      const { data: dbWa } = await supabase
        .from('whatsapp_logs')
        .select('*')
        .limit(50);

      if (dbWa) {
        setWhatsappLogs(
          dbWa.map((w) => ({
            id: w.id,
            type: w.type,
            to: w.to,
            message: w.message,
            sentAt: w.sent_at
          }))
        );
      }
    } catch (err) {
      console.error('Error cargando datos desde Supabase:', err);
    }
  }, [loadEventScopedData]);

  useEffect(() => {
    loadAllFromSupabase();
  }, [loadAllFromSupabase]);

  useEffect(() => {
    const channel = supabase
      .channel('raffle-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'events' }, () => {
        loadAllFromSupabase();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tickets' }, () => {
        const currentId = activeEventRef.current?.id;
        if (currentId) loadEventScopedData(currentId, activeEventRef.current);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reservations' }, () => {
        const currentId = activeEventRef.current?.id;
        if (currentId) loadEventScopedData(currentId, activeEventRef.current);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadAllFromSupabase, loadEventScopedData]);

  const appendAudit = async (actor: string, action: string, details: string) => {
    const newLog: AuditLog = {
      id: `AUD-${Date.now()}`,
      actor,
      action,
      details,
      timestamp: new Date().toLocaleString('es-MX')
    };
    setAuditLogs((prev) => [newLog, ...prev]);
    const { error } = await supabase.from('audit_logs').insert({
      id: newLog.id,
      actor: newLog.actor,
      action: newLog.action,
      details: newLog.details,
      timestamp: newLog.timestamp
    });
    if (error) console.error('Error guardando audit_log:', error);
  };

  const sendWhatsappNotification = async (
    type: WhatsappLog['type'],
    to: string,
    message: string
  ) => {
    const newLog: WhatsappLog = {
      id: `WA-${Date.now()}`,
      type,
      to,
      message,
      sentAt: new Date().toLocaleString('es-MX')
    };
    setWhatsappLogs((prev) => [newLog, ...prev]);
    const { error } = await supabase.from('whatsapp_logs').insert({
      id: newLog.id,
      type: newLog.type,
      to: newLog.to,
      message: newLog.message,
      sent_at: newLog.sentAt
    });
    if (error) console.error('Error guardando whatsapp_log:', error);
  };

  const addDepositAccount = async (data: Omit<DepositAccount, 'id'>, actor: string) => {
    const newAccount: DepositAccount = {
      ...data,
      id: `CTA-${Date.now().toString().slice(-4)}`
    };
    setDepositAccounts((prev) => [...prev, newAccount]);
    await supabase.from('deposit_accounts').insert({
      id: newAccount.id,
      bank: newAccount.bank,
      holder_name: newAccount.holderName,
      account_number: newAccount.accountNumber,
      active: newAccount.active
    });
    await appendAudit(
      actor,
      'CUENTA_DEPOSITO_AGREGADA',
      `Cuenta ${newAccount.bank} (${newAccount.accountNumber}) a nombre de ${newAccount.holderName}.`
    );
  };

  const updateDepositAccount = async (updated: DepositAccount, actor: string) => {
    setDepositAccounts((prev) =>
      prev.map((acc) => (acc.id === updated.id ? updated : acc))
    );
    await supabase
      .from('deposit_accounts')
      .update({
        bank: updated.bank,
        holder_name: updated.holderName,
        account_number: updated.accountNumber,
        active: updated.active
      })
      .eq('id', updated.id);

    await appendAudit(
      actor,
      'CUENTA_DEPOSITO_EDITADA',
      `Cuenta ${updated.id} modificada: ${updated.bank} | Titular: ${updated.holderName} | Cuenta: ${updated.accountNumber} (${updated.active ? 'Activa' : 'Oculta'}).`
    );
  };

  const deleteDepositAccount = async (id: string, actor: string) => {
    const target = depositAccounts.find((a) => a.id === id);
    if (!target) return;
    setDepositAccounts((prev) => prev.filter((acc) => acc.id !== id));
    await supabase.from('deposit_accounts').delete().eq('id', id);
    await appendAudit(
      actor,
      'CUENTA_DEPOSITO_ELIMINADA',
      `Cuenta ${target.bank} (${target.accountNumber}) eliminada.`
    );
  };

  const runSilentExpirationSweep = useCallback(async (forceExpireAllPending = false) => {
    const now = Date.now();
    const expiredIds = reservationsRef.current
      .filter(
        (r) =>
          r.status === 'PENDING_VERIFICATION' &&
          (forceExpireAllPending || r.expiresAt <= now)
      )
      .map((r) => r.id);

    if (expiredIds.length === 0) return 0;

    const currentEventId = activeEventRef.current.id;
    setReservations((prev) =>
      prev.map((r) => (expiredIds.includes(r.id) ? { ...r, status: 'EXPIRED' } : r))
    );
    setTicketsByEvent((prev) => ({
      ...prev,
      [currentEventId]: (prev[currentEventId] || []).map((t) =>
        t.reservationId && expiredIds.includes(t.reservationId) && t.status === 'PENDING_VERIFICATION'
          ? { ...t, status: 'AVAILABLE', reservationId: undefined }
          : t
      )
    }));

    await supabase.from('reservations').update({ status: 'EXPIRED' }).in('id', expiredIds);
    await supabase
      .from('tickets')
      .update({ status: 'AVAILABLE', reservation_id: null })
      .in('reservation_id', expiredIds)
      .eq('status', 'PENDING_VERIFICATION');

    return expiredIds.length;
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      runSilentExpirationSweep(false);
    }, 30000);
    return () => clearInterval(timer);
  }, [runSilentExpirationSweep]);

  const createReservation = async (
    ticketNumbers: string[],
    participantInput: Omit<Participant, 'registeredAt'>
  ): Promise<{ ok: boolean; error?: string; reservation?: Reservation }> => {
    const unavailable = activeTickets.filter(
      (t) => ticketNumbers.includes(t.number) && t.status !== 'AVAILABLE'
    );
    if (unavailable.length > 0) {
      return {
        ok: false,
        error: `Los boletos ${unavailable.map((u) => u.number).join(', ')} ya no están disponibles.`
      };
    }

    const phoneKey = normalizePhone10(participantInput.whatsapp) || participantInput.whatsapp;
    const existing = participants[phoneKey] || participants[participantInput.whatsapp];
    const finalParticipant: Participant = {
      ...existing,
      ...participantInput,
      whatsapp: phoneKey,
      registeredAt: existing?.registeredAt || new Date().toLocaleString('es-MX')
    };

    const now = Date.now();
    const newRes: ReservationWithReceipt = {
      id: `RES-${Math.floor(100000 + Math.random() * 900000)}`,
      eventId: activeEvent.id,
      participantWhatsapp: phoneKey,
      ticketNumbers,
      totalAmount: ticketNumbers.length * activeEvent.ticketPrice,
      createdAt: now,
      expiresAt: now + THREE_HOURS_MS,
      status: 'PENDING_VERIFICATION'
    };

    setParticipants((prev) => ({ ...prev, [phoneKey]: finalParticipant }));
    setReservations((prev) => [newRes, ...prev]);
    setTicketsByEvent((prev) => ({
      ...prev,
      [activeEvent.id]: (prev[activeEvent.id] || []).map((t) =>
        ticketNumbers.includes(t.number)
          ? { ...t, status: 'PENDING_VERIFICATION', reservationId: newRes.id }
          : t
      )
    }));

    await supabase.from('participants').upsert({
      whatsapp: finalParticipant.whatsapp,
      first_name: finalParticipant.firstName,
      last_name: finalParticipant.lastName,
      state: finalParticipant.state,
      registered_at: finalParticipant.registeredAt
    });

    const { error: resErr } = await supabase.from('reservations').insert(mapReservationToDb(newRes));
    if (resErr) {
      console.error('Error guardando reserva:', resErr);
      return { ok: false, error: 'No se pudo guardar la reserva en la nube.' };
    }

    await supabase
      .from('tickets')
      .update({ status: 'PENDING_VERIFICATION', reservation_id: newRes.id })
      .eq('event_id', activeEvent.id)
      .in('number', ticketNumbers);

    await sendWhatsappNotification(
      'APARTADO_REALIZADO',
      phoneKey,
      `Hola ${finalParticipant.firstName}, tu apartado (${newRes.id}) por ${ticketNumbers.length} boleto(s) [${ticketNumbers.join(', ')}] quedó registrado. Tienes 3 horas para subir tu comprobante en la web.`
    );

    return { ok: true, reservation: newRes };
  };

  const uploadReceipt = async (
    reservationId: string,
    paymentMethod: 'SPEI' | 'SPIN_OXXO',
    receiptFileName: string,
    receiptImageUrl?: string
  ) => {
    let finalUrl = receiptImageUrl;

    if (receiptImageUrl && receiptImageUrl.startsWith('data:')) {
      try {
        const res = await fetch(receiptImageUrl);
        const blob = await res.blob();
        const ext = blob.type.split('/')[1] || 'jpg';
        const path = `${activeEvent.id}/${reservationId}-${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from('receipts')
          .upload(path, blob, { upsert: true });

        if (!upErr) {
          const { data: pub } = supabase.storage.from('receipts').getPublicUrl(path);
          finalUrl = pub.publicUrl;
        }
      } catch (err) {
        console.error('Error subiendo comprobante a Storage:', err);
      }
    }

    const uploadedAt = new Date().toLocaleString('es-MX');

    setReservations((prev) =>
      prev.map((r) =>
        r.id === reservationId
          ? {
              ...r,
              paymentMethod,
              receiptFileName,
              receiptImageUrl: finalUrl ?? r.receiptImageUrl,
              receiptUploadedAt: uploadedAt
            }
          : r
      )
    );

    await supabase
      .from('reservations')
      .update({
        payment_method: paymentMethod,
        receipt_file_name: receiptFileName,
        receipt_image_url: finalUrl ?? null,
        receipt_uploaded_at: uploadedAt
      })
      .eq('id', reservationId);
  };

  const verifyPayment = async (
    reservationId: string,
    approve: boolean,
    actor: string,
    rejectionReason?: string
  ) => {
    const target = reservations.find((r) => r.id === reservationId);
    if (!target) return;

    if (approve) {
      setReservations((prev) =>
        prev.map((r) => (r.id === reservationId ? { ...r, status: 'PAID' } : r))
      );
      setTicketsByEvent((prev) => ({
        ...prev,
        [target.eventId]: (prev[target.eventId] || []).map((t) =>
          t.reservationId === reservationId ? { ...t, status: 'PAID' } : t
        )
      }));

      await supabase.from('reservations').update({ status: 'PAID' }).eq('id', reservationId);
      await supabase
        .from('tickets')
        .update({ status: 'PAID' })
        .eq('reservation_id', reservationId);

      await sendWhatsappNotification(
        'PAGO_CONFIRMADO',
        target.participantWhatsapp,
        `¡Pago confirmado! Tus boletos [${target.ticketNumbers.join(', ')}] del folio ${target.id} ya están PAGADOS y participando.`
      );
      await appendAudit(
        actor,
        'PAGO_CONFIRMADO',
        `Folio ${target.id} validado (${target.ticketNumbers.join(', ')})`
      );
    } else {
      const reason = rejectionReason?.trim() || 'Comprobante ilegible o monto incompleto';
      setReservations((prev) =>
        prev.map((r) =>
          r.id === reservationId ? { ...r, status: 'REJECTED', rejectionReason: reason } : r
        )
      );
      setTicketsByEvent((prev) => ({
        ...prev,
        [target.eventId]: (prev[target.eventId] || []).map((t) =>
          t.reservationId === reservationId
            ? { ...t, status: 'AVAILABLE', reservationId: undefined }
            : t
        )
      }));

      await supabase
        .from('reservations')
        .update({ status: 'REJECTED', rejection_reason: reason })
        .eq('id', reservationId);

      await supabase
        .from('tickets')
        .update({ status: 'AVAILABLE', reservation_id: null })
        .eq('reservation_id', reservationId);

      await sendWhatsappNotification(
        'PAGO_RECHAZADO',
        target.participantWhatsapp,
        `Tu pago del folio ${target.id} fue rechazado. Motivo: ${reason}.`
      );
      await appendAudit(actor, 'PAGO_RECHAZADO', `Folio ${target.id} rechazado. Motivo: ${reason}`);
    }
  };

  const evaluateLotteryDraw = async (officialNumber: string, actor: string) => {
    const ticket = activeTickets.find((t) => t.number === officialNumber);
    if (!ticket || ticket.status !== 'PAID') {
      await appendAudit(
        actor,
        'SORTEO_SIN_GANADOR',
        `Número oficial ${officialNumber} no corresponde a un boleto PAGADO. El evento continúa a la siguiente sesión.`
      );
      return {
        won: false,
        message: `El número ${officialNumber} está ${
          ticket ? (ticket.status === 'AVAILABLE' ? 'DISPONIBLE' : 'PENDIENTE') : 'FUERA DE RANGO'
        }. Conforme a la Regla 11, no hay ganador y la rifa continúa hasta la siguiente sesión de la Lotería Nacional.`
      };
    }

    const res = reservations.find((r) => r.id === ticket.reservationId);
    const winner = res
      ? participants[res.participantWhatsapp] ||
        participants[normalizePhone10(res.participantWhatsapp)]
      : undefined;

    const finishedAt = new Date().toLocaleString('es-MX');

    setEvents((prev) =>
      prev.map((e) =>
        e.id === activeEvent.id
          ? {
              ...e,
              status: 'FINISHED',
              winningNumber: officialNumber,
              winnerWhatsapp: winner?.whatsapp,
              finishedAt
            }
          : e
      )
    );

    await supabase
      .from('events')
      .update({
        status: 'FINISHED',
        winning_number: officialNumber,
        winner_whatsapp: winner?.whatsapp ?? null,
        finished_at: finishedAt
      })
      .eq('id', activeEvent.id);

    await appendAudit(
      actor,
      'EVENTO_FINALIZADO_GANADOR',
      `Ganador confirmado: Boleto ${officialNumber} (${winner?.firstName} ${winner?.lastName}).`
    );

    return {
      won: true,
      message: `¡GANADOR CONFIRMADO! Boleto #${officialNumber} perteneciente a ${winner?.firstName} ${winner?.lastName} (${winner?.state}).`
    };
  };

  const createEvent = async (
    data: Omit<RaffleEvent, 'id' | 'status' | 'digits'>,
    actor: string
  ) => {
    const digits = Math.max(4, String(data.totalTickets - 1).length);
    const eventId = `EVT-${Date.now().toString().slice(-6)}`;
    const finishedAt = new Date().toLocaleString('es-MX');

    const newEvent: RaffleEvent = {
      ...data,
      id: eventId,
      digits,
      status: 'ACTIVE'
    };

    const freshTickets = generateTickets(newEvent.totalTickets, digits).map((t) => ({
      ...t,
      status: 'AVAILABLE' as const,
      reservationId: undefined
    }));

    setReservations([]);
    setEvents((prev) => [
      newEvent,
      ...prev.map((ev) => ({
        ...ev,
        status: 'FINISHED' as const,
        finishedAt: ev.finishedAt || finishedAt
      }))
    ]);
    setTicketsByEvent((prev) => ({
      ...prev,
      [eventId]: freshTickets
    }));
    setActiveEventIdState(eventId);

    const { error: updErr } = await supabase
      .from('events')
      .update({ status: 'FINISHED', finished_at: finishedAt })
      .neq('id', eventId);
    if (updErr) console.error('Error cerrando eventos anteriores:', updErr);

    const { error: insErr } = await supabase.from('events').insert(mapEventToDb(newEvent));
    if (insErr) {
      console.error('Error insertando evento nuevo:', insErr);
      return;
    }

    const chunkSize = 500;
    for (let i = 0; i < freshTickets.length; i += chunkSize) {
      const batch = freshTickets.slice(i, i + chunkSize).map((t) => ({
        event_id: eventId,
        number: t.number,
        status: t.status,
        reservation_id: null
      }));
      const { error: tErr } = await supabase.from('tickets').insert(batch);
      if (tErr) {
        console.error('Error insertando lote de boletos:', tErr);
        break;
      }
    }

    await appendAudit(
      actor,
      'CREACION_EVENTO',
      `Nuevo evento "${newEvent.title}" publicado con ${newEvent.totalTickets} boletos disponibles a $${newEvent.ticketPrice} MXN. Evento anterior cerrado.`
    );
  };

  return {
    events,
    activeEvent,
    setActiveEventId,
    activeTickets,
    depositAccounts,
    addDepositAccount,
    updateDepositAccount,
    deleteDepositAccount,
    participants,
    reservations,
    whatsappLogs,
    auditLogs,
    createReservation,
    uploadReceipt,
    verifyPayment,
    evaluateLotteryDraw,
    createEvent,
    runSilentExpirationSweep
  };
}