import React, { useState } from 'react';
import { Printer, Search, Smartphone, Ticket as TicketIcon, X } from 'lucide-react';
import { Participant, RaffleEvent, Reservation, Ticket } from '../../types/raffle';

interface TicketVerifierModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: RaffleEvent;
  tickets: Ticket[];
  participants: Record<string, Participant>;
  reservations: Reservation[];
}

export const TicketVerifierModal: React.FC<TicketVerifierModalProps> = ({
  isOpen,
  onClose,
  event,
  tickets,
  participants,
  reservations
}) => {
  const [tab, setTab] = useState<'BY_TICKET' | 'BY_PHONE'>('BY_PHONE');
  const [ticketQuery, setTicketQuery] = useState('');
  const [phoneQuery, setPhoneQuery] = useState('');

  if (!isOpen) return null;

  const foundTicket = tickets.find((t) => t.number === ticketQuery.trim());
  const cleanPhone = phoneQuery.replace(/\D/g, '');
  const foundParticipant = cleanPhone.length === 10 ? participants[cleanPhone] : undefined;
  const userReservations = foundParticipant
    ? reservations.filter((r) => r.participantWhatsapp === foundParticipant.whatsapp)
    : [];

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-6 space-y-5 relative max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute right-4 top-4 text-slate-400 hover:text-white no-print">
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-xl font-extrabold text-white">Verificador Oficial de Boletos</h3>

        <div className="flex gap-2 no-print">
          <button
            onClick={() => setTab('BY_PHONE')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 ${
              tab === 'BY_PHONE' ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-300'
            }`}
          >
            <Smartphone className="w-4 h-4" /> Consultar por WhatsApp
          </button>
          <button
            onClick={() => setTab('BY_TICKET')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 ${
              tab === 'BY_TICKET' ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-300'
            }`}
          >
            <TicketIcon className="w-4 h-4" /> Consultar por Número
          </button>
        </div>

        {tab === 'BY_TICKET' ? (
          <div className="space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={ticketQuery}
                onChange={(e) => setTicketQuery(e.target.value.replace(/\D/g, ''))}
                placeholder="Ej. 0007"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
              />
            </div>

            {ticketQuery && (
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                {foundTicket ? (
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-slate-400">Boleto consultado</p>
                      <p className="text-2xl font-mono font-black text-white">#{foundTicket.number}</p>
                    </div>
                    <span
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                        foundTicket.status === 'PAID'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : foundTicket.status === 'PENDING_VERIFICATION'
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {foundTicket.status === 'PAID'
                        ? 'PAGADO'
                        : foundTicket.status === 'PENDING_VERIFICATION'
                        ? 'PENDIENTE POR VERIFICAR'
                        : 'DISPONIBLE'}
                    </span>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">Número no encontrado en la emisión actual.</p>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <input
              type="tel"
              maxLength={10}
              value={phoneQuery}
              onChange={(e) => setPhoneQuery(e.target.value.replace(/\D/g, ''))}
              placeholder="Ingresa WhatsApp a 10 dígitos (Ej. 3312345678)"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white no-print"
            />

            {foundParticipant && (
              <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                <div className="flex items-start justify-between border-b border-slate-800 pb-3">
                  <div>
                    <p className="text-xs text-emerald-400 font-bold uppercase">{event.title}</p>
                    <h4 className="text-lg font-extrabold text-white">
                      {foundParticipant.firstName} {foundParticipant.lastName}
                    </h4>
                    <p className="text-xs text-slate-400">
                      Estado: {foundParticipant.state} • WhatsApp: {foundParticipant.whatsapp}
                    </p>
                  </div>
                  <button
                    onClick={() => window.print()}
                    className="px-3 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 no-print"
                  >
                    <Printer className="w-4 h-4" /> Descargar PDF
                  </button>
                </div>

                {userReservations.map((res) => (
                  <div key={res.id} className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="font-mono text-slate-400">Folio: {res.id}</span>
                      <span className="font-bold text-emerald-400">{res.status}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {res.ticketNumbers.map((n) => (
                        <span
                          key={n}
                          className="px-2.5 py-1 rounded bg-slate-950 border border-slate-700 font-mono text-xs font-bold text-white"
                        >
                          #{n}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
