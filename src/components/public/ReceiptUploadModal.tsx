import React, { useEffect, useMemo, useState } from 'react';
import { FileImage, Smartphone, Upload, X } from 'lucide-react';
import { Reservation } from '../../types/raffle';

interface ReceiptUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  reservations: Reservation[];
  activeEventId?: string;
  initialReservationId?: string;
  onUploadReceipt: (
    reservationId: string,
    paymentMethod: 'SPEI' | 'SPIN_OXXO',
    receiptFileName: string,
    receiptImageUrl?: string
  ) => void;
}

const normalizeDigits = (val: string) => val.replace(/\D/g, '');
const lastTenDigits = (val: string) => {
  const digits = normalizeDigits(val);
  return digits.length > 10 ? digits.slice(-10) : digits;
};

export const ReceiptUploadModal: React.FC<ReceiptUploadModalProps> = ({
  isOpen,
  onClose,
  reservations,
  activeEventId,
  initialReservationId,
  onUploadReceipt
}) => {
  const [whatsappQuery, setWhatsappQuery] = useState('');
  const [selectedResId, setSelectedResId] = useState('');
  const [fileName, setFileName] = useState('');
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | undefined>(undefined);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      setErrorMsg('');
      setSuccessMsg('');
      setFileName('');
      setImagePreviewUrl(undefined);

      if (initialReservationId) {
        const preselected = reservations.find((r) => r.id === initialReservationId);
        setSelectedResId(initialReservationId);
        setWhatsappQuery(preselected ? lastTenDigits(preselected.participantWhatsapp) : '');
      } else {
        setSelectedResId('');
        setWhatsappQuery('');
      }
    }
  }, [isOpen, initialReservationId, reservations]);

  const targetPhone10 = lastTenDigits(whatsappQuery);

  const eventReservations = useMemo(() => {
    if (!activeEventId) return reservations;
    return reservations.filter((r) => r.eventId === activeEventId);
  }, [reservations, activeEventId]);

  const userReservations = useMemo(() => {
    if (targetPhone10.length < 10) return [];
    return eventReservations.filter(
      (r) => lastTenDigits(r.participantWhatsapp) === targetPhone10
    );
  }, [targetPhone10, eventReservations]);

  const pendingReservations = useMemo(
    () => userReservations.filter((r) => r.status === 'PENDING_VERIFICATION'),
    [userReservations]
  );

  if (!isOpen) return null;

  const activeReservation =
    pendingReservations.find((r) => r.id === selectedResId) ||
    pendingReservations[0];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImagePreviewUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (targetPhone10.length < 10) {
      setErrorMsg('Ingresa los 10 dígitos del WhatsApp con el que apartaste tus boletos.');
      return;
    }

    if (!activeReservation) {
      setErrorMsg('No tienes boletos pendientes de pago asociados a este número de WhatsApp en este evento.');
      return;
    }

    if (!fileName.trim()) {
      setErrorMsg('Selecciona la imagen de tu comprobante de pago.');
      return;
    }

    onUploadReceipt(activeReservation.id, 'SPEI', fileName.trim(), imagePreviewUrl);
    setSuccessMsg(
      `Comprobante enviado correctamente para tus boletos [${activeReservation.ticketNumbers.join(', ')}]. Queda en revisión del administrador.`
    );
  };

  const getStatusBadge = (status: Reservation['status']) => {
    if (status === 'PAID') {
      return {
        text: 'PAGADO',
        className: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
      };
    }
    if (status === 'PENDING_VERIFICATION') {
      return {
        text: 'APARTADO / PENDIENTE',
        className: 'bg-amber-500/20 text-amber-300 border-amber-500/40'
      };
    }
    return {
      text: status === 'REJECTED' ? 'RECHAZADO' : 'VENCIDO / LIBERADO',
      className: 'bg-rose-500/20 text-rose-300 border-rose-500/40'
    };
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
            <Upload className="w-5 h-5 text-emerald-400" /> Subir Comprobante de Pago
          </h3>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-slate-300 mb-1">
              Número de WhatsApp
            </label>
            <div className="relative">
              <Smartphone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                maxLength={10}
                value={whatsappQuery}
                onChange={(e) => {
                  setWhatsappQuery(e.target.value.replace(/\D/g, ''));
                  setSelectedResId('');
                }}
                placeholder="Ej. 3312345678"
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white font-mono"
              />
            </div>
          </div>

          {targetPhone10.length === 10 && (
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2.5">
              <p className="text-xs font-bold text-slate-300">
                Boletos en este evento para WhatsApp <span className="font-mono text-emerald-400">{targetPhone10}</span>:
              </p>

              {userReservations.length === 0 ? (
                <p className="text-xs text-amber-400">
                  No se encontraron boletos apartados ni pagados en este evento con este número de WhatsApp.
                </p>
              ) : (
                <div className="space-y-2">
                  {userReservations.map((r) => {
                    const badge = getStatusBadge(r.status);
                    const isSelectable = r.status === 'PENDING_VERIFICATION';
                    const isSelected = activeReservation?.id === r.id;

                    return (
                      <div
                        key={r.id}
                        onClick={() => isSelectable && setSelectedResId(r.id)}
                        className={`p-3 rounded-xl border transition space-y-2 ${
                          isSelected
                            ? 'bg-slate-900 border-emerald-500/60'
                            : 'bg-slate-900/60 border-slate-800'
                        } ${isSelectable ? 'cursor-pointer hover:border-slate-600' : 'opacity-80'}`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-white">
                            Total: ${r.totalAmount} MXN
                          </span>
                          <span className={`px-2 py-0.5 rounded border text-[10px] font-bold ${badge.className}`}>
                            {badge.text}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {r.ticketNumbers.map((num) => (
                            <span
                              key={num}
                              className="px-2.5 py-0.5 rounded bg-slate-950 border border-slate-700 font-mono text-xs font-bold text-amber-300"
                            >
                              #{num}
                            </span>
                          ))}
                        </div>

                        {r.receiptFileName && (
                          <p className="text-[11px] text-sky-400">
                            Comprobante ya adjuntado: {r.receiptFileName}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          <div>
            <label className="block text-xs text-slate-300 mb-1">Imagen del Comprobante</label>
            <label className="flex flex-col items-center justify-center p-4 rounded-xl bg-slate-950 border border-dashed border-slate-700 hover:border-emerald-500/60 cursor-pointer text-center gap-2">
              <FileImage className="w-6 h-6 text-emerald-400" />
              <span className="text-xs text-slate-300">
                {fileName ? fileName : 'Haz clic para seleccionar captura o foto del comprobante'}
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>

          {imagePreviewUrl && (
            <div className="p-2 rounded-xl bg-slate-950 border border-slate-800">
              <img
                src={imagePreviewUrl}
                alt="Vista previa del comprobante"
                className="max-h-48 w-full object-contain rounded-lg"
              />
            </div>
          )}

          {errorMsg && <p className="text-xs text-rose-400">{errorMsg}</p>}
          {successMsg && <p className="text-xs text-emerald-400">{successMsg}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold"
            >
              Cerrar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold"
            >
              Enviar Comprobante
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};