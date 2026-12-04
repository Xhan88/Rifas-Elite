import React from 'react';
import { Award, CreditCard, Search, ShieldCheck, Ticket, Upload } from 'lucide-react';

interface NavbarProps {
  mode: 'PUBLIC' | 'ADMIN';
  setMode: (m: 'PUBLIC' | 'ADMIN') => void;
  onOpenReceiptModal: () => void;
  onOpenVerifierModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  mode,
  setMode,
  onOpenReceiptModal,
  onOpenVerifierModal
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950/90 backdrop-blur-md no-print">
      <div className="bg-slate-900 border-b border-slate-800 px-4 py-1.5 text-xs flex items-center justify-between">
        <span className="text-slate-400">
          Entorno de Plataforma • Reglas de Negocio Activas (Lotería Nacional)
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMode('PUBLIC')}
            className={`px-3 py-1 rounded-full font-medium transition ${
              mode === 'PUBLIC'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            Vista Pública
          </button>
          <button
            onClick={() => setMode('ADMIN')}
            className={`px-3 py-1 rounded-full font-medium flex items-center gap-1.5 transition ${
              mode === 'ADMIN'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Dashboard Admin
          </button>
        </div>
      </div>

      <nav className="max-w-7xl mx-auto px-4 h-16 grid grid-cols-3 items-center">
        <div className="flex items-center gap-4 text-sm font-medium">
          <a href="#boletos" className="text-slate-200 hover:text-emerald-400 flex items-center gap-1.5">
            <Ticket className="w-4 h-4 text-emerald-400" />
            <span className="hidden sm:inline">Boletos disponibles</span>
          </a>
          <a href="#metodos-pago" className="text-slate-200 hover:text-emerald-400 flex items-center gap-1.5">
            <CreditCard className="w-4 h-4 text-emerald-400" />
            <span className="hidden md:inline">Métodos de pago</span>
          </a>
        </div>

        <div className="flex justify-center">
          <a href="#" className="flex items-center gap-2 font-extrabold tracking-tight text-lg sm:text-xl">
            <span className="p-1.5 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-600 text-slate-950">
              <Award className="w-5 h-5" />
            </span>
            <span>
              RIFAS <span className="text-emerald-400">ÉLITE</span>
            </span>
          </a>
        </div>

        <div className="flex items-center justify-end gap-2 sm:gap-3">
          <button
            onClick={onOpenVerifierModal}
            className="px-3 py-1.5 rounded-lg border border-slate-700 hover:border-slate-500 text-xs sm:text-sm text-slate-200 flex items-center gap-1.5"
          >
            <Search className="w-4 h-4 text-sky-400" />
            <span className="hidden sm:inline">Verificar boleto</span>
          </button>
          <button
            onClick={onOpenReceiptModal}
            className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs sm:text-sm flex items-center gap-1.5"
          >
            <Upload className="w-4 h-4" />
            <span>Sube tu pago</span>
          </button>
        </div>
      </nav>
    </header>
  );
};
