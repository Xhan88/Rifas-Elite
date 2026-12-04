import React from 'react';
import { CheckCircle2, Sparkles, Ticket, Trophy, Upload } from 'lucide-react';
import { RaffleEvent } from '../../types/raffle';

interface HeroSectionProps {
  event: RaffleEvent;
  availableCount: number;
  onOpenReceiptModal: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  event,
  availableCount,
  onOpenReceiptModal
}) => {
  return (
    <section className="relative overflow-hidden border-b border-slate-800 bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950">
      <div className="max-w-7xl mx-auto px-4 py-12 lg:py-16 grid lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            {event.status === 'ACTIVE'
              ? `SORTEO ACTIVO • ${availableCount} BOLETOS DISPONIBLES`
              : `SORTEO FINALIZADO • GANADOR #${event.winningNumber}`}
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
            {event.title}
          </h1>
          <p className="text-slate-300 text-base sm:text-lg">{event.subtitle}</p>

          <div className="grid sm:grid-cols-2 gap-3 pt-1">
            {event.prizesDescription.map((prize, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 flex items-start gap-2.5"
              >
                <Trophy className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <span className="text-xs sm:text-sm text-slate-200">{prize}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <a
              href="#boletos"
              className="px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm sm:text-base flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition"
            >
              <Ticket className="w-5 h-5" />
              Ver disponibles (${event.ticketPrice} MXN)
            </a>
            <button
              onClick={onOpenReceiptModal}
              className="px-6 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-semibold text-sm sm:text-base flex items-center gap-2 transition"
            >
              <Upload className="w-5 h-5 text-emerald-400" />
              Sube tu pago
            </button>
          </div>

          <div className="flex flex-wrap gap-5 text-xs text-slate-400 pt-2">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Apartado válido por 3 horas
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Resultados Lotería Nacional
            </span>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative rounded-2xl overflow-hidden border border-slate-800 shadow-2xl">
            <img
              src={event.heroImage}
              alt={event.title}
              className="w-full h-[320px] sm:h-[420px] object-cover"
            />
            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-transparent p-5 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wider text-emerald-400 font-bold">
                  Folio del Evento: {event.id}
                </p>
                <p className="text-sm text-slate-200">
                  Emisión total: {event.totalTickets} boletos numerados
                </p>
              </div>
              <span className="px-3 py-1.5 rounded-lg bg-slate-900/90 border border-slate-700 text-sm font-bold text-white">
                ${event.ticketPrice} MXN c/u
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
