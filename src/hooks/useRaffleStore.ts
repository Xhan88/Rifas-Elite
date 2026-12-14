import { useEffect, useState } from 'react';
import {
  INITIAL_EVENT,
  INITIAL_PARTICIPANTS,
  INITIAL_RESERVATIONS,
  generateTickets
} from '../data/mockData';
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
const DEPOSIT_ACCOUNTS_STORAGE_KEY = 'rifas_elite_deposit_accounts_v1';
const EVENTS_STORAGE_KEY = 'rifas_elite_events_v1';
const ACTIVE_EVENT_ID_STORAGE_KEY = 'rifas_elite_active_event_id_v1';
const TICKETS_BY_EVENT_STORAGE_KEY = 'rifas_elite_tickets_by_event_v1';
const RESERVATIONS_STORAGE_KEY = 'rifas_elite_reservations_v1';
const PARTICIPANTS_STORAGE_KEY = 'rifas_elite_participants_v1';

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

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch (err) {
    console.error(`Error leyendo ${key} de localStorage:`, err);
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`Error guardando ${key} en localStorage:`, err);
  }
}

function normalizePhone10(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  return digits.length > 10 ? digits.slice(-10) : digits;
}

export function useRaffleStore() {
  const [events, setEvents] = useState<RaffleEvent[]>(() => {
    const saved = readStorage<RaffleEvent[]>(EVENTS_STORAGE_KEY, [INITIAL_EVENT]);
    return Array.isArray(saved) && saved.length > 0 ? saved : [INITIAL_EVENT];
  });

  const [activeEventId, setActiveEventId] = useState<string>(() => {
    return readStorage<string>(ACTIVE_EVENT_ID_STORAGE_KEY, INITIAL_EVENT.id);
  });

  const [ticketsByEvent, setTicketsByEvent] = useState<Record<string, Ticket[]>>(() => {
    const saved = readStorage<Record<string, Ticket[]>>(TICKETS_BY_EVENT_STORAGE_KEY, {
      [INITIAL_EVENT.id]: generateTickets(INITIAL_EVENT.totalTickets, INITIAL_EVENT.digits)
    });
    return saved && typeof saved === 'object'
      ? saved
      : {
          [INITIAL_EVENT.id]: generateTickets(INITIAL_EVENT.totalTickets, INITIAL_EVENT.digits)
        };
  });

  useEffect(() => {
    writeStorage(EVENTS_STORAGE_KEY, events);
  }, [events]);

  useEffect(() => {
    writeStorage(ACTIVE_EVENT_ID_STORAGE_KEY, activeEventId);
  }, [activeEventId]);

  useEffect(() => {
    writeStorage(TICKETS_BY_EVENT_STORAGE_KEY, ticketsByEvent);
  }, [ticketsByEvent]);

  const [depositAccounts, setDepositAccounts] = useState<DepositAccount[]>(() => {
    const saved = readStorage<DepositAccount[]>(
      DEPOSIT_ACCOUNTS_STORAGE_KEY,
      DEFAULT_DEPOSIT_ACCOUNTS
    );
    return Array.isArray(saved) ? saved : DEFAULT_DEPOSIT_ACCOUNTS;
  });

  useEffect(() => {
    writeStorage(DEPOSIT_ACCOUNTS_STORAGE_KEY, depositAccounts);
  }, [depositAccounts]);

  const [participants, setParticipants] = useState<Record<string, Participant>>(() => {
    const saved = readStorage<Record<string, Participant>>(
      PARTICIPANTS_STORAGE_KEY,
      INITIAL_PARTICIPANTS
    );
    return saved && typeof saved === 'object' ? saved : INITIAL_PARTICIPANTS;
  });

  useEffect(() => {
    writeStorage(PARTICIPANTS_STORAGE_KEY, participants);
  }, [participants]);

  const [reservations, setReservations] = useState<ReservationWithReceipt[]>(() => {
    const saved = readStorage<ReservationWithReceipt[]>(
      RESERVATIONS_STORAGE_KEY,
      INITIAL_RESERVATIONS
    );
    return Array.isArray(saved) ? saved : INITIAL_RESERVATIONS;
  });

  useEffect(() => {
    writeStorage(RESERVATIONS_STORAGE_KEY, reservations);
  }, [reservations]);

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

  const appendAudit = (actor: string, action: string, details: string) => {
    setAuditLogs((prev) => [
      {
        id: `AUD-${Date.now()}`,
        actor,
        action,
        details,
        timestamp: new Date().toLocaleString('es-MX')
      },
      ...prev
    ]);
  };

  const sendWhatsappNotification = (
    type: WhatsappLog['type'],
    to: string,
    message: string
  ) => {
    setWhatsappLogs((prev) => [
      {
        id: `WA-${Date.now()}`,
        type,
        to,
        message,
        sentAt: new Date().toLocaleString('es-MX')
      },
      ...prev
    ]);
  };

  const addDepositAccount = (data: Omit<DepositAccount, 'id'>, actor: string) => {
    const newAccount: DepositAccount = {
      ...data,
      id: `CTA-${Date.now().toString().slice(-4)}`
    };
    setDepositAccounts((prev) => [...prev, newAccount]);
    appendAudit(
      actor,
      'CUENTA_DEPOSITO_AGREGADA',
      `Cuenta ${newAccount.bank} (${newAccount.accountNumber}) a nombre de ${newAccount.holderName}.`
    );
  };

  const updateDepositAccount = (updated: DepositAccount, actor: string) => {
    setDepositAccounts((prev) =>
      prev.map((acc) => (acc.id === updated.id ? updated : acc))
    );
    appendAudit(
      actor,
      'CUENTA_DEPOSITO_EDITADA',
      `Cuenta ${updated.id} modificada: ${updated.bank} | Titular: ${updated.holderName} | Cuenta: ${updated.accountNumber} (${updated.active ? 'Activa' : 'Oculta'}).`
    );
  };

  const deleteDepositAccount = (id: string, actor: string) => {
    const target = depositAccounts.find((a) => a.id === id);
    if (!target) return;
    setDepositAccounts((prev) => prev.filter((acc) => acc.id !== id));
    appendAudit(
      actor,
      'CUENTA_DEPOSITO_ELIMINADA',
      `Cuenta ${target.bank} (${target.accountNumber}) eliminada.`
    );
  };

  const runSilentExpirationSweep = (forceExpireAllPending = false) => {
    const now = Date.now();
    const expiredIds = reservations
      .filter(
        (r) =>
          r.status === 'PENDING_VERIFICATION' &&
          (forceExpireAllPending || r.expiresAt <= now)
      )
      .map((r) => r.id);

    if (expiredIds.length === 0) return 0;

    setReservations((prev) =>
      prev.map((r) => (expiredIds.includes(r.id) ? { ...r, status: 'EXPIRED' } : r))
    );

    setTicketsByEvent((prev) => {
      const updated = { ...prev };
      for (const evtId of Object.keys(updated)) {
        updated[evtId] = updated[evtId].map((t) =>
          t.reservationId && expiredIds.includes(t.reservationId) && t.status === 'PENDING_VERIFICATION'
            ? { ...t, status: 'AVAILABLE', reservationId: undefined }
            : t
        );
      }
      return updated;
    });

    return expiredIds.length;
  };

  useEffect(() => {
    const timer = setInterval(() => {
      runSilentExpirationSweep(false);
    }, 15000);
    return () => clearInterval(timer);
  });

  const createReservation = (
    ticketNumbers: string[],
    participantInput: Omit<Participant, 'registeredAt'>
  ): { ok: boolean; error?: string; reservation?: Reservation } => {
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

    setParticipants((prev) => ({
      ...prev,
      [phoneKey]: finalParticipant
    }));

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

    setReservations((prev) => [newRes, ...prev]);
    setTicketsByEvent((prev) => ({
      ...prev,
      [activeEvent.id]: prev[activeEvent.id].map((t) =>
        ticketNumbers.includes(t.number)
          ? { ...t, status: 'PENDING_VERIFICATION', reservationId: newRes.id }
          : t
      )
    }));

    sendWhatsappNotification(
      'APARTADO_REALIZADO',
      phoneKey,
      `Hola ${finalParticipant.firstName}, tu apartado (${newRes.id}) por ${ticketNumbers.length} boleto(s) [${ticketNumbers.join(', ')}] quedó registrado. Tienes 3 horas para subir tu comprobante en la web.`
    );

    return { ok: true, reservation: newRes };
  };

  const uploadReceipt = (
    reservationId: string,
    paymentMethod: 'SPEI' | 'SPIN_OXXO',
    receiptFileName: string,
    receiptImageUrl?: string
  ) => {
    setReservations((prev) =>
      prev.map((r) =>
        r.id === reservationId
          ? {
              ...r,
              paymentMethod,
              receiptFileName,
              receiptImageUrl: receiptImageUrl ?? r.receiptImageUrl,
              receiptUploadedAt: new Date().toLocaleString('es-MX')
            }
          : r
      )
    );
  };

  const verifyPayment = (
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
        [target.eventId]: prev[target.eventId].map((t) =>
          t.reservationId === reservationId ? { ...t, status: 'PAID' } : t
        )
      }));
      sendWhatsappNotification(
        'PAGO_CONFIRMADO',
        target.participantWhatsapp,
        `¡Pago confirmado! Tus boletos [${target.ticketNumbers.join(', ')}] del folio ${target.id} ya están PAGADOS y participando.`
      );
      appendAudit(actor, 'PAGO_CONFIRMADO', `Folio ${target.id} validado (${target.ticketNumbers.join(', ')})`);
    } else {
      const reason = rejectionReason?.trim() || 'Comprobante ilegible o monto incompleto';
      setReservations((prev) =>
        prev.map((r) =>
          r.id === reservationId ? { ...r, status: 'REJECTED', rejectionReason: reason } : r
        )
      );
      setTicketsByEvent((prev) => ({
        ...prev,
        [target.eventId]: prev[target.eventId].map((t) =>
          t.reservationId === reservationId
            ? { ...t, status: 'AVAILABLE', reservationId: undefined }
            : t
        )
      }));
      sendWhatsappNotification(
        'PAGO_RECHAZADO',
        target.participantWhatsapp,
        `Tu pago del folio ${target.id} fue rechazado. Motivo: ${reason}.`
      );
      appendAudit(actor, 'PAGO_RECHAZADO', `Folio ${target.id} rechazado. Motivo: ${reason}`);
    }
  };

  const evaluateLotteryDraw = (officialNumber: string, actor: string) => {
    const ticket = activeTickets.find((t) => t.number === officialNumber);
    if (!ticket || ticket.status !== 'PAID') {
      appendAudit(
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

    setEvents((prev) =>
      prev.map((e) =>
        e.id === activeEvent.id
          ? {
              ...e,
              status: 'FINISHED',
              winningNumber: officialNumber,
              winnerWhatsapp: winner?.whatsapp,
              finishedAt: new Date().toLocaleString('es-MX')
            }
          : e
      )
    );

    appendAudit(
      actor,
      'EVENTO_FINALIZADO_GANADOR',
      `Ganador confirmado: Boleto ${officialNumber} (${winner?.firstName} ${winner?.lastName}). Historial archivado.`
    );

    return {
      won: true,
      message: `¡GANADOR CONFIRMADO! Boleto #${officialNumber} perteneciente a ${winner?.firstName} ${winner?.lastName} (${winner?.state}).`
    };
  };

  const createEvent = (data: Omit<RaffleEvent, 'id' | 'status' | 'digits'>, actor: string) => {
    const digits = Math.max(4, String(data.totalTickets - 1).length);
    const eventId = `EVT-${Date.now().toString().slice(-6)}`;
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
        finishedAt: ev.finishedAt || new Date().toLocaleString('es-MX')
      }))
    ]);
    setTicketsByEvent((prev) => ({
      ...prev,
      [eventId]: freshTickets
    }));
    setActiveEventId(eventId);
    appendAudit(
      actor,
      'CREACION_EVENTO',
      `Nuevo evento "${newEvent.title}" publicado con ${newEvent.totalTickets} boletos disponibles a $${newEvent.ticketPrice} MXN. Evento anterior cerrado e historial reiniciado.`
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