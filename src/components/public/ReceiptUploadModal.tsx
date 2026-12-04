import React, { useState } from 'react';
import { CheckCircle2, FileUp, ShieldAlert, X } from 'lucide-react';
import { Reservation } from '../../types/raffle';

interface ReceiptUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  reservations: Reservation[];
  initialReservationId?: string;
  onUploadReceipt: (
    reservationId: string,
    method: 'SPEI' | 'SPIN_OXXO',
    fileName: string
  ) => void;
}

export const ReceiptUploadModal: React.FC<ReceiptUploadModalProps> = ({
  isOpen,
  onClose,
  reservations,
  initialReservationId,
  onUploadReceipt
}) => {
  const pendingReservations = reservations.filter((r) => r.status === 'PENDING_VERIFICATION');
  const [selectedId, setSelectedId] = useState(
    initialReservationId || pendingReservations[0]?.id || ''
  );
  const [method, setMethod] = useState<'SPEI' | 'SPIN_OXXO'>('SPEI');
  const [fileName, setFileName] = useState('');
  const [done, setDone] = useState(false);

  if (!isOpen) return null;

  const activeRes = pendingReservations.find((r) => r.id === (selectedId || pendingReservations[0]?.id));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRes || !fileName) return;
    onUploadReceipt(activeRes.id, method, fileName);
    setDone(true);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 space-y-5 relative">
        <button
          onClick={() => {
            setDone(false);
            onClose();
          }}
          className="absolute right-4 top-4 text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-xl font-extrabold text-white">Subir Comprobante de Pago</h3>

        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200 flex items-start gap-2">
          <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <span>
            <strong>Obligatorio por plataforma:</strong> No se aceptan comprobantes enviados por WhatsApp. El comprobante debe cubrir el monto total del apartado.
          </span>
        </div>

        {done ? (
          <div className="text-center py-4 space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
            <p className="text-base font-bold text-white">Comprobante asociado correctamente</p>
            <p className="text-xs text-slate-400">
              Nuestro equipo de validación verificará la transferencia bancaria / Spin by OXXO y recibirás tu confirmación por WhatsApp.
            </p>
          </div>
        ) : pendingReservations.length === 0 ? (
          <p className="text-sm text-slate-400 py-4">
            No tienes apartados pendientes por verificar en este momento.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Selecciona tu folio de apartado pendiente
              </label>
              <select
                value={activeRes?.id || ''}
                onChange={(e) => setSelectedId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
              >
                {pendingReservations.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.id} — Boletos [{r.ticketNumbers.join(', ')}] — Total: ${r.totalAmount} MXN
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Método utilizado</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setMethod('SPEI')}
                  className={`py-2.5 rounded-xl border text-xs font-bold ${
                    method === 'SPEI'
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                      : 'bg-slate-950 border-slate-700 text-slate-400'
                  }`}
                >
                  Transferencia SPEI
                </button>
                <button
                  type="button"
                  onClick={() => setMethod('SPIN_OXXO')}
                  className={`py-2.5 rounded-xl border text-xs font-bold ${
                    method === 'SPIN_OXXO'
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                      : 'bg-slate-950 border-slate-700 text-slate-400'
                  }`}
                >
                  Spin by OXXO
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Archivo del comprobante (JPG, PNG o PDF)
              </label>
              <label className="flex flex-col items-center justify-center p-5 border-2 border-dashed border-slate-700 hover:border-emerald-500 rounded-xl cursor-pointer bg-slate-950">
                <FileUp className="w-6 h-6 text-emerald-400 mb-1" />
                <span className="text-xs text-slate-300">
                  {fileName || 'Haz clic para seleccionar tu comprobante'}
                </span>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) setFileName(f.name);
                  }}
                  required
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={!fileName}
              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-extrabold text-sm"
            >
              Enviar Comprobante a Revisión
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
