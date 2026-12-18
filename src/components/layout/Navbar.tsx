import React, { useState } from 'react';
import { Award, CreditCard, Menu, Search, ShieldCheck, Ticket, Upload, X } from 'lucide-react';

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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSectionLink = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);

    const scrollToTarget = () => {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.location.hash = `#${sectionId}`;
      }
    };

    if (mode !== 'PUBLIC') {
      setMode('PUBLIC');
      setTimeout(scrollToTarget, 60);
    } else {
      scrollToTarget();
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950/90 backdrop-blur-md no-print">
      <div className="bg-slate-900 border-b border-slate-800 px-3 sm:px-4 py-1.5 text-xs flex items-center justify-between gap-2">
        <span className="text-slate-400 truncate">
          Entorno de Plataforma • Reglas de Negocio Activas (Lotería Nacional)
        </span>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setMode('PUBLIC')}
            className={`px-2.5 sm:px-3 py-1 rounded-full font-medium whitespace-nowrap transition ${
              mode === 'PUBLIC'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            Vista Pública
          </button>
          <button
            type="button"
            onClick={() => setMode('ADMIN')}
            className={`px-2.5 sm:px-3 py-1 rounded-full font-medium flex items-center gap-1 whitespace-nowrap transition ${
              mode === 'ADMIN'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span>Dashboard Admin</span>
          </button>
        </div>
      </div>

      <nav className="max-w-7xl mx-auto px-3 sm:px-4 h-16 flex items-center justify-between gap-2">
        {/* Links en escritorio */}
        <div className="hidden lg:flex items-center gap-5 text-sm font-medium shrink-0">
          <a
            href="#boletos"
            onClick={(e) => handleSectionLink(e, 'boletos')}
            className="text-slate-200 hover:text-emerald-400 flex items-center gap-1.5 whitespace-nowrap transition"
          >
            <Ticket className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Boletos disponibles</span>
          </a>
          <a
            href="#metodos-pago"
            onClick={(e) => handleSectionLink(e, 'metodos-pago')}
            className="text-slate-200 hover:text-emerald-400 flex items-center gap-1.5 whitespace-nowrap transition"
          >
            <CreditCard className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Métodos de pago</span>
          </a>
        </div>

        {/* Marca en una sola línea */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setMobileMenuOpen(false);
            if (mode !== 'PUBLIC') setMode('PUBLIC');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-2 font-extrabold tracking-tight text-base sm:text-xl whitespace-nowrap shrink-0"
        >
          <span className="p-1.5 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-600 text-slate-950 shrink-0">
            <Award className="w-4 h-4 sm:w-5 sm:h-5" />
          </span>
          <span className="whitespace-nowrap">
            RIFAS <span className="text-emerald-400">ÉLITE</span>
          </span>
        </a>

        {/* Acciones derechas */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenVerifierModal}
            className="px-2.5 sm:px-3 py-1.5 rounded-lg border border-slate-700 hover:border-slate-500 text-xs sm:text-sm text-slate-200 flex items-center gap-1.5 whitespace-nowrap shrink-0 transition"
          >
            <Search className="w-4 h-4 text-sky-400 shrink-0" />
            <span className="hidden sm:inline">Verificar boleto</span>
          </button>

          <button
            type="button"
            onClick={onOpenReceiptModal}
            className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs sm:text-sm flex items-center gap-1.5 whitespace-nowrap shrink-0 transition"
          >
            <Upload className="w-4 h-4 shrink-0" />
            <span className="whitespace-nowrap">Sube tu pago</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Menú de secciones"
            className="lg:hidden p-2 rounded-lg border border-slate-800 hover:border-slate-700 text-slate-300 shrink-0 transition"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </nav>

      {/* Menú móvil con #boletos y #metodos-pago */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-800 bg-slate-950 px-4 py-2.5 flex flex-col gap-1 text-sm font-medium">
          <a
            href="#boletos"
            onClick={(e) => handleSectionLink(e, 'boletos')}
            className="px-3 py-2 rounded-lg text-slate-200 hover:bg-slate-900 hover:text-emerald-400 flex items-center gap-2"
          >
            <Ticket className="w-4 h-4 text-emerald-400 shrink-0" />
             <span>Boletos disponibles</span>
          </a>
          <a
            href="#metodos-pago"
            onClick={(e) => handleSectionLink(e, 'metodos-pago')}
            className="px-3 py-2 rounded-lg text-slate-200 hover:bg-slate-900 hover:text-emerald-400 flex items-center gap-2"
          >
            <CreditCard className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Métodos de pago y FAQ</span>
          </a>
        </div>
      )}
    </header>
  );
};
