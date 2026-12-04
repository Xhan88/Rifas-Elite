import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  FileCheck,
  History,
  MessageSquare,
  PlusCircle,
  Trophy,
  XCircle
} from 'lucide-react';
import {
  AuditLog,
  Participant,
  RaffleEvent,
  Reservation,
  Ticket,
  WhatsappLog
} from '../../types/raffle';

interface AdminDashboardProps {
  events: RaffleEvent[];
  activeEvent: RaffleEvent;
  onSelectEvent: (id: string) => void;
  tickets: Ticket[];
  participants: Record<string, Participant>;
  reservations: Reservation[];
  whatsappLogs: WhatsappLog[];
  auditLogs: AuditLog[];
  onVerifyPayment: (id: string, approve: boolean, actor: string, reason?: string) => void;
  onEvaluateDraw: (officialNumber: string, actor: string) => { won: boolean; message: string };
  onCreateEvent: (data: Omit<RaffleEvent, 'id' | 'status' | 'digits'>, actor: string) => void;
  onSimulateExpiration: () => number;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  events,
  activeEvent,
  onSelectEvent,
  tickets,
  participants,
  reservations,
  whatsappLogs,
  auditLogs,
  onVerifyPayment,
  onEvaluateDraw,
  onCreateEvent,
  onSimulateExpiration
}) => {
  const [tab, setTab] = useState<'PAGOS' | 'SORTEO' | 'EVENTOS' | 'AUDITORIA'>('PAGOS');
  const [actorRole, setActorRole] = useState<'Admin Principal' | 'Encargado de Pagos'>('Admin Principal');
  const [rejectReasons, setRejectReasons] = useState<Record<string, string>>({});
  const [lotteryNumber, setLotteryNumber] = useState('');
  const [drawResultMsg, setDrawResultMsg] = useState('');

  const [newTitle, setNewTitle] = useState('');
  const [newPrice, setNewPrice] = useState(250);
  const [newTotal, setNewTotal] = useState(100);
  const [newHero, setNewHero] = useState(
    'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1400&q=80'
  );

  const eventReservations = reservations.filter((r) => r.eventId === activeEvent.id);

  const handleDrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lotteryNumber.trim()) return;
    const res = onEvaluateDraw(lotteryNumber.trim(), actorRole);
    setDrawResultMsg(res.message);
  };

  const handleCreateEventSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onCreateEvent(
      {
        title: newTitle.trim(),
        subtitle: 'Sorteo oficial basado en Lotería Nacional',
        ticketPrice: newPrice,
        totalTickets: newTotal,
        heroImage: newHero,
        prizeImages: [newHero],
        prizesDescription: [newTitle.trim()]
      },
      actorRole
    );
    setNewTitle('');
    setTab('PAGOS');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
            Centro Control Administrativo
          </span>
          <h1 className="text-2xl font-extrabold text-white">{activeEvent.title}</h1>
          <p className="text-xs text-slate-400">
            Estado: <strong>{activeEvent.status}</strong> • Boletos totales: {tickets.length}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={activeEvent.id}
            onChange={(e) => onSelectEvent(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
          >
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.id} — {ev.title} ({ev.status})
              </option>
            ))}
          </select>

          <select
            value={actorRole}
            onChange={(e) => setActorRole(e.target.value as 'Admin Principal' | 'Encargado de Pagos')}
            className="px-3 py-2 rounded-xl bg-slate-950 border border-amber-500/40 text-xs text-amber-300 font-semibold"
          >
            <option value="Admin Principal">Rol: Admin Principal</option>
            <option value="Encargado de Pagos">Rol: Encargado de Pagos</option>
          </select>

          <button
            onClick={() => {
              const released = onSimulateExpiration();
              alert(`Barrido silencioso ejecutado. Apartados vencidos liberados sin mensaje: ${released}`);
            }}
            className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 flex items-center gap-1.5"
          >
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            Simular Vencimiento 3h
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ['PAGOS', 'Verificación de Pagos', FileCheck],
            ['SORTEO', 'Cierre Lotería Nacional', Trophy],
            ['EVENTOS', 'Nuevo Evento (Directo)', PlusCircle],
            ['AUDITORIA', 'Auditoría y WhatsApp (3)', History]
          ] as const
        ).map(([key, label, Icon]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
              tab === key
                ? 'bg-amber-500 text-slate-950'
                : 'bg-slate-900 border border-slate-800 text-slate-300 hover:border-slate-600'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {tab === 'PAGOS' && (
        <div className="space-y-4">
          {eventReservations.map((res) => {
            const person = participants[res.participantWhatsapp];
            return (
              <div
                key={res.id}
                className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-emerald-400">{res.id}</span>
                    <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-slate-800 text-slate-200">
                      {res.status}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-white">
                    {person?.firstName} {person?.lastName} ({person?.state}) — WA: {res.participantWhatsapp}
                  </p>
                  <p className="text-xs text-slate-300">
                    Boletos: <span className="font-mono text-amber-300">{res.ticketNumbers.join(', ')}</span> •
                    Importe: <strong>${res.totalAmount} MXN</strong>
                  </p>
                  <p className="text-xs text-slate-400">
                    Comprobante web:{' '}
                    {res.receiptFileName ? (
                      <span className="text-sky-400 underline">
                        {res.receiptFileName} ({res.paymentMethod})
                      </span>
                    ) : (
                      <span className="text-rose-400">Aún no subido por el participante</span>
                    )}
                  </p>
                </div>

                {res.status === 'PENDING_VERIFICATION' && (
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <input
                      type="text"
                      placeholder="Motivo si rechazas..."
                      value={rejectReasons[res.id] || ''}
                      onChange={(e) =>
                        setRejectReasons((prev) => ({ ...prev, [res.id]: e.target.value }))
                      }
                      className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                    />
                    <button
                      onClick={() => onVerifyPayment(res.id, true, actorRole)}
                      className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Confirmar Pago
                    </button>
                    <button
                      onClick={() =>
                        onVerifyPayment(res.id, false, actorRole, rejectReasons[res.id])
                      }
                      className="px-4 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 font-bold text-xs flex items-center justify-center gap-1"
                    >
                      <XCircle className="w-4 h-4" /> Rechazar
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {tab === 'SORTEO' && (
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 max-w-2xl space-y-4">
          <h3 className="text-lg font-extrabold text-white">
            Validación de Resultado Oficial — Lotería Nacional
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Solo el <strong>Admin Principal</strong> decide cuándo ejecutar el cierre. Si el número oficial de la Lotería Nacional no corresponde a un boleto <strong>PAGADO</strong>, el evento no cierra y continúa hacia la siguiente sesión oficial.
          </p>

          <form onSubmit={handleDrawSubmit} className="flex gap-3">
            <input
              type="text"
              value={lotteryNumber}
              onChange={(e) => setLotteryNumber(e.target.value.replace(/\D/g, ''))}
              placeholder="Ej. 0007 (Pagado) o 0001 (Disponible)"
              className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white font-mono"
            />
            <button
              type="submit"
              disabled={actorRole !== 'Admin Principal' || activeEvent.status === 'FINISHED'}
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-extrabold text-xs"
            >
              Verificar Resultado
            </button>
          </form>

          {drawResultMsg && (
            <div className="p-4 rounded-xl bg-slate-950 border border-amber-500/40 text-xs text-amber-200">
              {drawResultMsg}
            </div>
          )}
        </div>
      )}

      {tab === 'EVENTOS' && (
        <form
          onSubmit={handleCreateEventSubmit}
          className="p-6 rounded-2xl bg-slate-900 border border-slate-800 max-w-2xl space-y-4"
        >
          <h3 className="text-lg font-extrabold text-white">
            Crear y Publicar Nueva Rifa (Sin Borradores)
          </h3>
          <div>
            <label className="block text-xs text-slate-300 mb-1">Título del Premio / Rifa</label>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Ej. Gran Sorteo Porsche Macan 2026"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-300 mb-1">Cantidad de Boletos</label>
              <input
                type="number"
                min={10}
                max={10000}
                value={newTotal}
                onChange={(e) => setNewTotal(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Precio por Boleto (MXN)</label>
              <input
                type="number"
                min={10}
                value={newPrice}
                onChange={(e) => setNewPrice(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">URL Imagen Principal del Hero</label>
            <input
              type="url"
              value={newHero}
              onChange={(e) => setNewHero(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
            />
          </div>
          <button
            type="submit"
            disabled={actorRole !== 'Admin Principal'}
            className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-extrabold text-xs"
          >
            Publicar Rifa Inmediatamente
          </button>
        </form>
      )}

      {tab === 'AUDITORIA' && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
              <History className="w-4 h-4 text-amber-400" /> Bitácora de Auditoría Administrativa
            </h3>
            {auditLogs.map((log) => (
              <div key={log.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1">
                <div className="flex justify-between text-amber-400 font-bold">
                  <span>{log.action}</span>
                  <span>{log.timestamp}</span>
                </div>
                <p className="text-slate-200">{log.details}</p>
                <p className="text-slate-500">Ejecutado por: {log.actor}</p>
              </div>
            ))}
          </div>

          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-emerald-400" /> Notificaciones WhatsApp (Solo 3 Eventos)
            </h3>
            {whatsappLogs.length === 0 ? (
              <p className="text-xs text-slate-400">
                Aún no se disparan notificaciones en esta sesión. (Nunca se envían recordatorios ni avisos de expiración).
              </p>
            ) : (
              whatsappLogs.map((w) => (
                <div key={w.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1">
                  <div className="flex justify-between text-emerald-400 font-bold">
                    <span>{w.type}</span>
                    <span>Para: {w.to}</span>
                  </div>
                  <p className="text-slate-200">{w.message}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
