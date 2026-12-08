import React, { useEffect, useMemo, useState } from 'react';
import { FileImage, Search, Upload, X } from 'lucide-react';
import { Reservation } from '../../types/raffle';

interface ReceiptUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  reservations: Reservation[];
  initialReservationId?: string;
  onUploadReceipt: (
    reservationId: string,
    paymentMethod: 'SPEI' | 'SPIN_OXXO',
    receiptFileName: string,
    receiptImageUrl?: string
  ) => void;
}

export const ReceiptUploadModal: React.FC<ReceiptUploadModalProps> = ({
  isOpen,
  onClose,
  reservations,
  initialReservationId,
  onUploadReceipt
}) => {
  const [lookupQuery, setLookupQuery] = useState('');
  const [selectedResId, setSelectedResId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'SPEI' | 'SPIN_OXXO'>('SPEI');
  const [fileName, setFileName] = useState('');
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | undefined>(undefined);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      setErrorMsg('');
      setSuccessMsg('');
      if (initialReservationId) {
        setSelectedResId(initialReservationId);
        setLookupQuery(initialReservationId);
      } else {
        setSelectedResId('');
        setLookupQuery('');
      }
      setFileName('');
      setImagePreviewUrl(undefined);
    }
  }, [isOpen, initialReservationId]);

  const matchingReservations = useMemo(() => {
    const q = lookupQuery.trim().toLowerCase();
    if (!q) {
      return reservations.filter((r) => r.status === 'PENDING_VERIFICATION');
    }

    const ticketTokens = q
      .split(/[\s,]+/)
      .map((token) => token.trim())
      .filter(Boolean);

    return reservations.filter((r) => {
      const matchesId = r.id.toLowerCase().includes(q);
      const matchesTickets =
        ticketTokens.length > 0 &&
        ticketTokens.every((token) =>
          r.ticketNumbers.some((num) => num.toLowerCase().includes(token))
        );
      return matchesId || matchesTickets;
    });
  }, [lookupQuery, reservations]);

  if (!isOpen) return null;

  const activeReservation =
    reservations.find((r) => r.id === selectedResId) ||
    (matchingReservations.length === 1 ? matchingReservations[0] : undefined);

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

    const targetId = activeReservation?.id || selectedResId.trim();
    if (!targetId) {
      setErrorMsg('Escribe tu número de registro o el número de boleto(s) que apartaste.');
      return;
    }

    if (!fileName.trim()) {
      setErrorMsg('Selecciona la imagen de tu comprobante de pago.');
      return;
    }

    onUploadReceipt(targetId, paymentMethod, fileName.trim(), imagePreviewUrl);
    setSuccessMsg(`Comprobante cargado para el registro ${targetId}. Queda en revisión del administrador.`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
            <Upload className="w-5 h-5 text-emerald-400" /> Subir Comprobante de Pago
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-slate-300 mb-1">
              Número de Registro (Folio) o Número(s) de Boleto
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={lookupQuery}
                onChange={(e) => {
                  setLookupQuery(e.target.value);
                  setSelectedResId('');
                }}
                placeholder="Ej. RES-123456 o boleto 0007 (o varios: 0007, 0012)"
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white font-mono"
              />
            </div>
          </div>

          {matchingReservations.length > 0 && (
            <div className="space-y-1.5">
              <label className="block text-xs text-slate-400">Selecciona tu apartado encontrado:</label>
              <select
                value={activeReservation?.id || ''}
                onChange={(e) => setSelectedResId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
              >
                <option value="">-- Elige un registro --</option>
                {matchingReservations.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.id} • Boletos: {r.ticketNumbers.join(', ')} • ${r.totalAmount} MXN ({r.status})
                  </option>
                ))}
              </select>
            </div>
          )}

          {lookupQuery.trim() && matchingReservations.length === 0 && (
            <p className="text-xs text-amber-400">
              No se encontró ningún apartado con ese folio o número de boleto.
            </p>
          )}

          <div>
            <label className="block text-xs text-slate-300 mb-1">Método de Pago Utilizado</label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as 'SPEI' | 'SPIN_OXXO')}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
            >
              <option value="SPEI">Transferencia Bancaria SPEI</option>
              <option value="SPIN_OXXO">Spin by OXXO</option>
            </select>
          </div>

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