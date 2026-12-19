import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Clock, Lock, X } from 'lucide-react';
import { MEXICAN_STATES } from '../../data/mockData';
import { Participant, Reservation } from '../../types/raffle';

interface ReservationModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedNumbers: string[];
  ticketPrice: number;
  participants: Record<string, Participant>;
  onConfirmReservation: (
    ticketNumbers: string[],
    participant: Omit<Participant, 'registeredAt'>
  ) => Promise<{ ok: boolean; error?: string; reservation?: Reservation }>;
  onProceedToUpload: (reservationId: string) => void;
}

export const ReservationModal: React.FC<ReservationModalProps> = ({
  isOpen,
  onClose,
  selectedNumbers,
  ticketPrice,
  participants,
  onConfirmReservation,
  onProceedToUpload
}) => {
  const [whatsapp, setWhatsapp] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [state, setState] = useState('Jalisco');
  const [isLockedParticipant, setIsLockedParticipant] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdReservation, setCreatedReservation] = useState<Reservation | null>(null);

  useEffect(() => {
    const cleanPhone = whatsapp.replace(/\D/g, '');
    if (cleanPhone.length === 10 && participants[cleanPhone]) {
      const found = participants[cleanPhone];
      setFirstName(found.firstName);
      setLastName(found.lastName);
      setState(found.state);
      setIsLockedParticipant(true);
    } else if (isLockedParticipant) {
      setIsLockedParticipant(false);
      setFirstName('');
      setLastName('');
    }
  }, [whatsapp, participants, isLockedParticipant]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const cleanPhone = whatsapp.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      setError('Ingresa un número de WhatsApp válido a 10 dígitos.');
      return;
    }
    if (!firstName.trim() || !lastName.trim()) {
      setError('Nombre y apellidos son obligatorios.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await onConfirmReservation(selectedNumbers, {
        whatsapp: cleanPhone,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        state
      });

      if (!res.ok) {
        setError(res.error || 'No se pudo completar el apartado.');
      } else if (res.reservation) {
        setCreatedReservation(res.reservation);
      }
    } catch (err) {
      console.error('Error al confirmar apartado:', err);
      setError('Ocurrió un error de conexión al apartar tus boletos.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 space-y-5 relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        {!createdReservation ? (
          <>
            <div>
              <h3 className="text-xl font-extrabold text-white">Apartar Boletos Seleccionados</h3>
              <p className="text-xs text-slate-400 mt-1">
                Boletos:{' '}
                <span className="text-emerald-400 font-mono">{selectedNumbers.join(', ')}</span> •
                Total:{' '}
                <strong className="text-white">
                  ${selectedNumbers.length * ticketPrice} MXN
                </strong>
              </p>
            </div>

            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 flex items-start gap-2">
              <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong>Regla de apartado:</strong> Al confirmar, tus boletos quedarán reservados por{' '}
                <strong>3 horas exactas</strong>. No existe cancelación manual por parte del comprador.
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Número de WhatsApp (10 dígitos — prueba 3312345678 para ver autocompletado)
                </label>
                <input
                  type="tel"
                  maxLength={10}
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value.replace(/\D/g, ''))}
                  placeholder="Ej. 3312345678"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm"
                  required
                />
              </div>

              {isLockedParticipant && (
                <div className="p-2.5 rounded-lg bg-sky-500/10 border border-sky-500/30 text-xs text-sky-300 flex items-center gap-2">
                  <Lock className="w-4 h-4 shrink-0" />
                  Participante recurrente identificado. Tus datos registrados están protegidos y no pueden editarse.
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Nombre(s)</label>
                  <input
                    type="text"
                    disabled={isLockedParticipant}
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm disabled:opacity-60"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Apellidos</label>
                  <input
                    type="text"
                    disabled={isLockedParticipant}
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm disabled:opacity-60"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Estado de la República
                </label>
                <select
                  disabled={isLockedParticipant}
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm disabled:opacity-60"
                >
                  {MEXICAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              {error && (
                <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" /> {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-extrabold text-sm"
              >
                {isSubmitting
                  ? 'Guardando apartado...'
                  : `Confirmar Apartado (${selectedNumbers.length} boletos)`}
              </button>
            </form>
          </>
        ) : (
          <div className="space-y-4 text-center py-2">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
            <h3 className="text-xl font-extrabold text-white">¡Apartado Registrado!</h3>
            <p className="text-sm text-slate-300">
              Folio de operación:{' '}
              <strong className="text-emerald-400">{createdReservation.id}</strong>
            </p>
            <p className="text-xs text-slate-400">
              Se envió notificación automática a tu WhatsApp ({createdReservation.participantWhatsapp}).
              Tienes 3 horas para realizar tu pago y subir el comprobante aquí en la web.
            </p>
            <div className="pt-2 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  const id = createdReservation.id;
                  setCreatedReservation(null);
                  onProceedToUpload(id);
                }}
                className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm"
              >
                Subir Comprobante de Pago Ahora
              </button>
              <button
                type="button"
                onClick={() => {
                  setCreatedReservation(null);
                  onClose();
                }}
                className="w-full py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
              >
                Cerrar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};