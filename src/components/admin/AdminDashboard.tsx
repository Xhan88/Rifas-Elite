import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Edit3,
  Eye,
  FileCheck,
  History,
  MessageSquare,
  Plus,
  PlusCircle,
  Trash2,
  Trophy,
  X,
  XCircle
} from 'lucide-react';
import {
  DepositAccount,
  ReservationWithReceipt,
  WinnerRecord
} from '../../hooks/useRaffleStore';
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
  activeEvent: RaffleEvent | null;
  onSelectEvent: (id: string) => void;
  tickets: Ticket[];
  depositAccounts: DepositAccount[];
  onAddDepositAccount: (data: Omit<DepositAccount, 'id'>, actor: string) => Promise<void> | void;
  onUpdateDepositAccount: (updated: DepositAccount, actor: string) => Promise<void> | void;
  onDeleteDepositAccount: (id: string, actor: string) => Promise<void> | void;
  participants: Record<string, Participant>;
  reservations: Reservation[];
  winners?: WinnerRecord[];
  onDeleteWinner?: (id: string) => Promise<void> | void;
  whatsappLogs: WhatsappLog[];
  auditLogs: AuditLog[];
  onVerifyPayment: (
    id: string,
    approve: boolean,
    actor: string,
    reason?: string
  ) => Promise<void> | void;
  onEvaluateDraw: (
    officialNumber: string,
    actor: string
  ) => Promise<{ won: boolean; message: string }>;
  onCreateEvent: (
    data: Omit<RaffleEvent, 'id' | 'status' | 'digits'>,
    actor: string
  ) => Promise<void> | void;
  onSimulateExpiration: () => Promise<number> | number;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  events,
  activeEvent,
  onSelectEvent,
  tickets,
  depositAccounts,
  onAddDepositAccount,
  onUpdateDepositAccount,
  onDeleteDepositAccount,
  participants,
  reservations,
  winners = [],
  onDeleteWinner,
  whatsappLogs,
  auditLogs,
  onVerifyPayment,
  onEvaluateDraw,
  onCreateEvent,
  onSimulateExpiration
}) => {
  const [tab, setTab] = useState<'PAGOS' | 'CUENTAS' | 'SORTEO' | 'EVENTOS' | 'AUDITORIA'>('PAGOS');
  const [actorRole, setActorRole] = useState<'Admin Principal' | 'Encargado de Pagos'>('Admin Principal');
  const [rejectReasons, setRejectReasons] = useState<Record<string, string>>({});
  const [lotteryNumber, setLotteryNumber] = useState('');
  const [drawResultMsg, setDrawResultMsg] = useState('');
  const [isEvaluatingDraw, setIsEvaluatingDraw] = useState(false);
  const [isCreatingEvent, setIsCreatingEvent] = useState(false);
  const [inspectedReservation, setInspectedReservation] = useState<ReservationWithReceipt | null>(null);

  const [newTitle, setNewTitle] = useState('');
  const [newPrice, setNewPrice] = useState(250);
  const [newTotal, setNewTotal] = useState(100);
  const [newHero, setNewHero] = useState(
    'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1400&q=80'
  );

  const [editingAccountId, setEditingAccountId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<DepositAccount | null>(null);

  const [showNewAccount, setShowNewAccount] = useState(false);
  const [newBank, setNewBank] = useState('');
  const [newHolderName, setNewHolderName] = useState('');
  const [newAccountNumber, setNewAccountNumber] = useState('');

  const eventReservations = activeEvent
    ? (reservations.filter((r) => r.eventId === activeEvent.id) as ReservationWithReceipt[])
    : [];

  const handleDrawSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lotteryNumber.trim() || !activeEvent) return;
    setIsEvaluatingDraw(true);
    try {
      const res = await onEvaluateDraw(lotteryNumber.trim(), actorRole);
      setDrawResultMsg(res.message);
    } finally {
      setIsEvaluatingDraw(false);
    }
  };

  const handleCreateEventSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setIsCreatingEvent(true);
    try {
      await onCreateEvent(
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
    } finally {
      setIsCreatingEvent(false);
    }
  };

  const handleStartEditAccount = (acc: DepositAccount) => {
    setEditingAccountId(acc.id);
    setEditForm({ ...acc });
  };

  const handleSaveAccountEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editForm || !editForm.holderName.trim() || !editForm.accountNumber.trim()) return;

    await onUpdateDepositAccount(
      {
        ...editForm,
        bank: editForm.bank.trim(),
        holderName: editForm.holderName.trim(),
        accountNumber: editForm.accountNumber.trim()
      },
      actorRole
    );
    setEditingAccountId(null);
    setEditForm(null);
  };

  const handleAddAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBank.trim() || !newHolderName.trim() || !newAccountNumber.trim()) return;

    await onAddDepositAccount(
      {
        bank: newBank.trim(),
        holderName: newHolderName.trim(),
        accountNumber: newAccountNumber.trim(),
        active: true
      },
      actorRole
    );
    setNewBank('');
    setNewHolderName('');
    setNewAccountNumber('');
    setShowNewAccount(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
            Centro Control Administrativo
          </span>
          <h1 className="text-2xl font-extrabold text-white">
            {activeEvent ? activeEvent.title : 'Sin evento activo'}
          </h1>
          <p className="text-xs text-slate-400">
            {activeEvent ? (
              <>
                Estado: <strong>{activeEvent.status}</strong> • Boletos totales: {tickets.length}
              </>
            ) : (
              'Crea un evento en la pestaña "Nuevo Evento (Directo)" para iniciar.'
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {events.length > 1 && (
            <select
              value={activeEvent?.id || ''}
              onChange={(e) => onSelectEvent(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-200"
            >
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.title} ({ev.status})
                </option>
              ))}
            </select>
          )}

          <select
            value={actorRole}
            onChange={(e) =>
              setActorRole(e.target.value as 'Admin Principal' | 'Encargado de Pagos')
            }
            className="px-3 py-2 rounded-xl bg-slate-950 border border-amber-500/40 text-xs text-amber-300 font-semibold"
          >
            <option value="Admin Principal">Rol: Admin Principal</option>
            <option value="Encargado de Pagos">Rol: Encargado de Pagos</option>
          </select>

          <button
            type="button"
            onClick={async () => {
              const released = await onSimulateExpiration();
              alert(
                `Barrido silencioso ejecutado. Apartados vencidos liberados sin mensaje: ${released}`
              );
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
            ['CUENTAS', 'Cuentas de Depósito', CreditCard],
            ['SORTEO', 'Cierre Lotería Nacional', Trophy],
            ['EVENTOS', 'Nuevo Evento (Directo)', PlusCircle],
            ['AUDITORIA', `Auditoría y WhatsApp (${whatsappLogs.length})`, History]
          ] as const
        ).map(([key, label, Icon]) => (
          <button
            key={key}
            type="button"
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
          {eventReservations.length === 0 && (
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-slate-400">
              No hay apartados registrados para el evento actual.
            </div>
          )}

          {eventReservations.map((res) => {
            const cleanResWa = res.participantWhatsapp.replace(/\D/g, '').slice(-10);
            const person =
              participants[res.participantWhatsapp] ||
              participants[cleanResWa] ||
              Object.values(participants).find(
                (p) => p.whatsapp.replace(/\D/g, '').slice(-10) === cleanResWa
              );

            const fullName = [person?.firstName, person?.lastName]
              .filter(Boolean)
              .join(' ')
              .trim();

            return (
              <div
                key={res.id}
                className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col lg:flex-row lg:items-start justify-between gap-4"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-emerald-400">{res.id}</span>
                    <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-slate-800 text-slate-200">
                      {res.status}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-white">
                    {fullName || 'Participante sin nombre registrado'}
                    {person?.state ? ` (${person.state})` : ''} — WA: {res.participantWhatsapp}
                  </p>
                  <p className="text-xs text-slate-300">
                    Boletos:{' '}
                    <span className="font-mono text-amber-300">
                      {res.ticketNumbers.join(', ')}
                    </span>{' '}
                    • Importe: <strong>${res.totalAmount} MXN</strong>
                  </p>
                  <p className="text-xs text-slate-400">
                    Comprobante web:{' '}
                    {res.receiptFileName ? (
                      <span className="text-sky-400 font-semibold">
                        {res.receiptFileName} ({res.paymentMethod})
                      </span>
                    ) : (
                      <span className="text-rose-400">Aún no subido por el participante</span>
                    )}
                  </p>

                  {res.receiptImageUrl ? (
                    <div className="pt-2 flex flex-col sm:flex-row sm:items-center gap-3">
                      <img
                        src={res.receiptImageUrl}
                        alt={`Comprobante de ${res.id}`}
                        onClick={() => setInspectedReservation(res)}
                        className="w-44 h-28 object-cover rounded-xl border border-slate-700 hover:border-emerald-400 cursor-pointer transition"
                      />
                      <button
                        type="button"
                        onClick={() => setInspectedReservation(res)}
                        className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-emerald-300 font-bold flex items-center gap-1.5 self-start"
                      >
                        <Eye className="w-4 h-4" /> Ver Comprobante Grande
                      </button>
                    </div>
                  ) : (
                    res.receiptFileName && (
                      <p className="text-[11px] text-amber-400">
                        Archivo registrado sin vista previa de imagen en esta sesión.
                      </p>
                    )
                  )}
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
                      type="button"
                      onClick={() => onVerifyPayment(res.id, true, actorRole)}
                      className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Confirmar Pago
                    </button>
                    <button
                      type="button"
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

      {inspectedReservation && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-slate-900 border border-slate-700 p-6 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-white">
                  Comprobante — Folio {inspectedReservation.id}
                </h3>
                <p className="text-xs text-slate-400">
                  Método: <strong>{inspectedReservation.paymentMethod || 'No especificado'}</strong> •
                  Monto: <strong>${inspectedReservation.totalAmount} MXN</strong> • Boletos:{' '}
                  <span className="font-mono text-amber-300">
                    {inspectedReservation.ticketNumbers.join(', ')}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectedReservation(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {inspectedReservation.receiptImageUrl ? (
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex justify-center">
                <img
                  src={inspectedReservation.receiptImageUrl}
                  alt={`Comprobante completo ${inspectedReservation.id}`}
                  className="max-h-[65vh] w-auto object-contain rounded-lg"
                />
              </div>
            ) : (
              <p className="text-xs text-rose-400">Este folio no tiene imagen cargada.</p>
            )}

            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Archivo: {inspectedReservation.receiptFileName || '—'}</span>
              <span>Subido: {inspectedReservation.receiptUploadedAt || '—'}</span>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setInspectedReservation(null)}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs"
              >
                Cerrar Vista
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === 'CUENTAS' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-extrabold text-white">Cuentas Bancarias y Depósito</h3>
              <p className="text-xs text-slate-400">
                Edita el nombre del titular y el número de cuenta/CLABE en los que el usuario puede depositar.
              </p>
            </div>
            <button
              type="button"
              disabled={actorRole !== 'Admin Principal'}
              onClick={() => setShowNewAccount((prev) => !prev)}
              className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 self-start"
            >
              <Plus className="w-4 h-4" /> Nueva Cuenta
            </button>
          </div>

          {showNewAccount && actorRole === 'Admin Principal' && (
            <form
              onSubmit={handleAddAccount}
              className="p-5 rounded-2xl bg-slate-900 border border-emerald-500/40 space-y-4 max-w-2xl"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-emerald-400">Agregar Cuenta de Depósito</h4>
                <button
                  type="button"
                  onClick={() => setShowNewAccount(false)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Banco / Método</label>
                  <input
                    type="text"
                    value={newBank}
                    onChange={(e) => setNewBank(e.target.value)}
                    placeholder="Ej. Banorte / Spin OXXO"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Nombre del Titular</label>
                  <input
                    type="text"
                    value={newHolderName}
                    onChange={(e) => setNewHolderName(e.target.value)}
                    placeholder="Nombre completo"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Número de Cuenta / CLABE</label>
                  <input
                    type="text"
                    value={newAccountNumber}
                    onChange={(e) => setNewAccountNumber(e.target.value)}
                    placeholder="CLABE o tarjeta"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white font-mono"
                    required
                  />
                </div>
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs"
              >
                Guardar Cuenta
              </button>
            </form>
          )}

          <div className="grid md:grid-cols-2 gap-4">
            {depositAccounts.map((acc) => {
              const isEditing = editingAccountId === acc.id && editForm;

              return (
                <div
                  key={acc.id}
                  className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3"
                >
                  {isEditing ? (
                    <form onSubmit={handleSaveAccountEdit} className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-amber-400">Editando {acc.id}</span>
                        <label className="flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editForm.active}
                            onChange={(e) =>
                              setEditForm({ ...editForm, active: e.target.checked })
                            }
                          />
                          Activa
                        </label>
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">Banco / Método</label>
                        <input
                          type="text"
                          value={editForm.bank}
                          onChange={(e) => setEditForm({ ...editForm, bank: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">
                          Nombre del Titular
                        </label>
                        <input
                          type="text"
                          value={editForm.holderName}
                          onChange={(e) =>
                            setEditForm({ ...editForm, holderName: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-400 mb-1">
                          Número de Cuenta / CLABE
                        </label>
                        <input
                          type="text"
                          value={editForm.accountNumber}
                          onChange={(e) =>
                            setEditForm({ ...editForm, accountNumber: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white font-mono"
                          required
                        />
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="submit"
                          className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" /> Guardar Cambios
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingAccountId(null);
                            setEditForm(null);
                          }}
                          className="px-3 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs"
                        >
                          Cancelar
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-extrabold text-white">{acc.bank}</span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            acc.active
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {acc.active ? 'ACTIVA' : 'OCULTA'}
                        </span>
                      </div>

                      <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                        <p className="text-xs text-slate-400">
                          Titular: <strong className="text-slate-100">{acc.holderName}</strong>
                        </p>
                        <p className="text-sm font-mono font-bold text-emerald-400">
                          {acc.accountNumber}
                        </p>
                      </div>

                      {actorRole === 'Admin Principal' && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleStartEditAccount(acc)}
                            className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 font-bold text-xs flex items-center gap-1"
                          >
                            <Edit3 className="w-3.5 h-3.5" /> Editar Datos
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteDepositAccount(acc.id, actorRole)}
                            className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 font-bold text-xs flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Eliminar
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'SORTEO' && (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 max-w-2xl space-y-4">
            <h3 className="text-lg font-extrabold text-white">
              Validación de Resultado Oficial — Lotería Nacional
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Solo el <strong>Admin Principal</strong> decide cuándo ejecutar el cierre. Si el número
              oficial de la Lotería Nacional no corresponde a un boleto <strong>PAGADO</strong>, el
              evento no cierra y continúa hacia la siguiente sesión oficial.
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
                disabled={
                  actorRole !== 'Admin Principal' ||
                  !activeEvent ||
                  activeEvent.status === 'FINISHED' ||
                  isEvaluatingDraw
                }
                className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-extrabold text-xs"
              >
                {isEvaluatingDraw ? 'Verificando...' : 'Verificar Resultado'}
              </button>
            </form>

            {drawResultMsg && (
              <div className="p-4 rounded-xl bg-slate-950 border border-amber-500/40 text-xs text-amber-200">
                {drawResultMsg}
              </div>
            )}
          </div>

          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 max-w-3xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-white">
                  Registro Ligero de Ganadores
                </h3>
                <p className="text-xs text-slate-400">
                  Solo guarda número, nombre y boletos. Puedes eliminar registros cuando quieras.
                </p>
              </div>
            </div>

            {winners.length === 0 ? (
              <p className="text-xs text-slate-400">No hay ganadores registrados todavía.</p>
            ) : (
              <div className="space-y-3">
                {winners.map((w) => (
                  <div
                    key={w.id}
                    className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 text-xs">
                      <p className="font-bold text-white">
                        {w.winnerName}{' '}
                        <span className="font-mono text-amber-300">#{w.winningNumber}</span>
                      </p>
                      <p className="text-slate-400">
                        Boletos:{' '}
                        <span className="font-mono text-emerald-400">
                          {w.ticketNumbers.join(', ')}
                        </span>{' '}
                        • {w.eventTitle}
                      </p>
                    </div>

                    {onDeleteWinner && actorRole === 'Admin Principal' && (
                      <button
                        type="button"
                        onClick={() => onDeleteWinner(w.id)}
                        className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 font-bold text-xs flex items-center gap-1 self-start sm:self-center"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Eliminar
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'EVENTOS' && (
        <form
          onSubmit={handleCreateEventSubmit}
          className="p-6 rounded-2xl bg-slate-900 border border-slate-800 max-w-2xl space-y-4"
        >
          <h3 className="text-lg font-extrabold text-white">
            Crear y Publicar Nueva Rifa (Reemplaza el Evento Anterior)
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
            disabled={actorRole !== 'Admin Principal' || isCreatingEvent}
            className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-extrabold text-xs"
          >
            {isCreatingEvent ? 'Publicando...' : 'Publicar Rifa Inmediatamente'}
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
              <div
                key={log.id}
                className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1"
              >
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
              <MessageSquare className="w-4 h-4 text-emerald-400" /> Notificaciones WhatsApp (Solo
              3 Eventos)
            </h3>
            {whatsappLogs.length === 0 ? (
              <p className="text-xs text-slate-400">
                Aún no se disparan notificaciones en esta sesión. (Nunca se envían recordatorios ni
                avisos de expiración).
              </p>
            ) : (
              whatsappLogs.map((w) => (
                <div
                  key={w.id}
                  className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1"
                >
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