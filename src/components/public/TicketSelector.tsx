import React, { useMemo, useState } from 'react';
import { Dices, Filter, Search, ShoppingBag, Trash2 } from 'lucide-react';
import { FilterMode, Ticket } from '../../types/raffle';
import { filterTickets, pickRandomAvailable } from '../../utils/ticketHelpers';

interface TicketSelectorProps {
  tickets: Ticket[];
  ticketPrice: number;
  selectedNumbers: string[];
  onToggleNumber: (num: string) => void;
  onAddMultiple: (nums: string[]) => void;
  onClearSelection: () => void;
  onProceedCheckout: () => void;
  disabled: boolean;
}

export const TicketSelector: React.FC<TicketSelectorProps> = ({
  tickets,
  ticketPrice,
  selectedNumbers,
  onToggleNumber,
  onAddMultiple,
  onClearSelection,
  onProceedCheckout,
  disabled
}) => {
  const [query, setQuery] = useState('');
  const [filterMode, setFilterMode] = useState<FilterMode>('CONTAINS');
  const [randomQty, setRandomQty] = useState(3);

  const counts = useMemo(() => {
    return {
      available: tickets.filter((t) => t.status === 'AVAILABLE').length,
      pending: tickets.filter((t) => t.status === 'PENDING_VERIFICATION').length,
      paid: tickets.filter((t) => t.status === 'PAID').length
    };
  }, [tickets]);

  const filtered = useMemo(() => filterTickets(tickets, query, filterMode), [tickets, query, filterMode]);

  const handleLuckyMachine = () => {
    const picked = pickRandomAvailable(tickets, randomQty, selectedNumbers);
    if (picked.length > 0) onAddMultiple(picked);
  };

  return (
    <section id="boletos" className="max-w-7xl mx-auto px-4 py-12 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">Selección de Boletos</h2>
          <p className="text-sm text-slate-400">
            Haz clic sobre los números disponibles para apartarlos en una sola operación (vigencia de 3 horas).
          </p>
        </div>

        <div className="flex flex-wrap gap-3 text-xs font-semibold">
          <span className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            Disponibles ({counts.available})
          </span>
          <span className="px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            Pendientes por verificar ({counts.pending})
          </span>
          <span className="px-3 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            Pagados ({counts.paid})
          </span>
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 grid lg:grid-cols-12 gap-4 items-center">
        <div className="lg:col-span-4 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value.replace(/\D/g, ''))}
            placeholder="Buscar número de boleto..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:border-emerald-500 outline-none"
          />
        </div>

        <div className="lg:col-span-4 flex flex-wrap items-center gap-1.5">
          <Filter className="w-4 h-4 text-slate-400 mr-1" />
          {(
            [
              ['CONTAINS', 'Contiene'],
              ['EQUALS', 'Igual'],
              ['STARTS_WITH', 'Empieza'],
              ['ENDS_WITH', 'Termina']
            ] as [FilterMode, string][]
          ).map(([mode, label]) => (
            <button
              key={mode}
              onClick={() => setFilterMode(mode)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                filterMode === mode
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-slate-950 text-slate-300 border border-slate-800 hover:border-slate-600'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="lg:col-span-4 flex items-center justify-end gap-2">
          <select
            value={randomQty}
            onChange={(e) => setRandomQty(Number(e.target.value))}
            className="px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
          >
            {[1, 2, 3, 5, 10].map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? 'boleto' : 'boletos'}
              </option>
            ))}
          </select>
          <button
            disabled={disabled}
            onClick={handleLuckyMachine}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-bold flex items-center gap-2 transition"
          >
            <Dices className="w-4 h-4" />
            Maquinita Aleatoria
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 sm:grid-cols-8 md:grid-cols-10 gap-2 max-h-[440px] overflow-y-auto p-3 rounded-2xl bg-slate-900/50 border border-slate-800">
        {filtered.map((ticket) => {
          const isSelected = selectedNumbers.includes(ticket.number);
          const isAvailable = ticket.status === 'AVAILABLE';

          let style =
            'bg-slate-900 border-slate-700 text-slate-100 hover:border-emerald-400 cursor-pointer';
          if (isSelected) {
            style = 'bg-emerald-500 border-emerald-400 text-slate-950 font-black scale-105 shadow-md';
          } else if (ticket.status === 'PENDING_VERIFICATION') {
            style = 'bg-amber-500/15 border-amber-500/40 text-amber-300 cursor-not-allowed';
          } else if (ticket.status === 'PAID') {
            style = 'bg-rose-500/15 border-rose-500/40 text-rose-300 line-through cursor-not-allowed';
          }

          return (
            <button
              key={ticket.number}
              disabled={!isAvailable || disabled}
              onClick={() => onToggleNumber(ticket.number)}
              title={
                ticket.status === 'AVAILABLE'
                  ? `Boleto ${ticket.number} disponible`
                  : ticket.status === 'PENDING_VERIFICATION'
                  ? 'Pendiente por verificar'
                  : 'Pagado'
              }
              className={`py-2.5 rounded-lg border text-xs sm:text-sm font-mono font-bold transition ${style}`}
            >
              {ticket.number}
            </button>
          );
        })}
      </div>

      {selectedNumbers.length > 0 && !disabled && (
        <div className="sticky bottom-4 z-30 p-4 rounded-2xl bg-slate-900 border border-emerald-500/50 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs text-emerald-400 font-bold uppercase">
              {selectedNumbers.length} boleto(s) seleccionado(s) • Total: $
              {selectedNumbers.length * ticketPrice} MXN
            </div>
            <div className="flex flex-wrap gap-1.5">
              {selectedNumbers.map((num) => (
                <span
                  key={num}
                  onClick={() => onToggleNumber(num)}
                  className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono text-xs cursor-pointer hover:bg-rose-500/30 hover:text-rose-200"
                >
                  #{num} ×
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              onClick={onClearSelection}
              className="px-3 py-2.5 rounded-xl border border-slate-700 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1"
            >
              <Trash2 className="w-4 h-4" /> Limpiar
            </button>
            <button
              onClick={onProceedCheckout}
              className="flex-1 sm:flex-initial px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2"
            >
              <ShoppingBag className="w-4 h-4" />
              Apartar Boletos
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
