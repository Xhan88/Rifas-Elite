import React from 'react';
import { Building2, HelpCircle, MessageCircle, Phone, Smartphone } from 'lucide-react';
import { DepositAccount } from '../../hooks/useRaffleStore';

interface PaymentMethodsAndFaqProps {
  depositAccounts?: DepositAccount[];
}

export const PaymentMethodsAndFaq: React.FC<PaymentMethodsAndFaqProps> = ({
  depositAccounts = []
}) => {
  const activeAccounts = depositAccounts.filter((acc) => acc.active);

  return (
    <>
      <section id="metodos-pago" className="border-t border-slate-800 bg-slate-900/40 py-12">
        <div className="max-w-7xl mx-auto px-4 space-y-6">
          <div>
            <h2 className="text-2xl font-extrabold text-white">Métodos de Pago Oficiales</h2>
            <p className="text-sm text-slate-400">
              Realiza tu transferencia por el monto exacto y sube tu comprobante directamente en esta página.
            </p>
          </div>

          {activeAccounts.length === 0 ? (
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 text-sm text-slate-400">
              No hay cuentas de depósito activas en este momento.
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {activeAccounts.map((acc, index) => {
                const isSpin = acc.bank.toLowerCase().includes('spin') || acc.bank.toLowerCase().includes('oxxo');

                return (
                  <div
                    key={acc.id}
                    className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-2"
                  >
                    <div
                      className={`flex items-center gap-2 font-bold ${
                        isSpin ? 'text-amber-400' : 'text-emerald-400'
                      }`}
                    >
                      {isSpin ? (
                        <Smartphone className="w-5 h-5" />
                      ) : (
                        <Building2 className="w-5 h-5" />
                      )}
                      {acc.bank}
                    </div>
                    <p className="text-sm font-mono text-white">
                      {index === 0 && !isSpin ? 'CLABE / Cuenta: ' : 'Cuenta / Tarjeta: '}
                      {acc.accountNumber}
                    </p>
                    <p className="text-xs text-slate-300">
                      Titular: <strong className="text-white">{acc.holderName}</strong>
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-12 space-y-6">
        <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
          <HelpCircle className="w-6 h-6 text-emerald-400" /> Preguntas Frecuentes
        </h2>

        <div className="grid md:grid-cols-2 gap-4 text-sm">
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1.5">
            <h3 className="font-bold text-white">¿Cómo se elige al ganador?</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Con base en los resultados oficiales de la Lotería Nacional. Únicamente participan boletos con estado PAGADO; si el número oficial no fue pagado, el sorteo continúa a la siguiente sesión oficial.
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1.5">
            <h3 className="font-bold text-white">¿Cuánto tiempo dura mi apartado?</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Tienes 3 horas exactas para efectuar el pago completo y subir tu comprobante en el portal. Si no se confirma el pago dentro de ese plazo, los números se liberan automáticamente.
            </p>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-800 bg-slate-950 py-10 text-xs text-slate-400 no-print">
        <div className="max-w-7xl mx-auto px-4 grid sm:grid-cols-3 gap-6">
          <div className="space-y-2">
            <p className="text-white font-bold text-sm">RIFAS ÉLITE MX</p>
            <p>Plataforma transparente de sorteos con validación de comprobantes y auditoría administrativa.</p>
          </div>
          <div className="space-y-2">
            <p className="text-white font-bold text-sm">Contacto Directo</p>
            <p className="flex items-center gap-1.5"><MessageCircle className="w-4 h-4 text-emerald-400" /> WhatsApp Soporte: +52 33 1000 2000</p>
            <p className="flex items-center gap-1.5"><Phone className="w-4 h-4 text-sky-400" /> Teléfono Oficina: (33) 3600 9000</p>
          </div>
          <div className="space-y-2">
            <p className="text-white font-bold text-sm">Legal y Redes</p>
            <p>Instagram • Facebook • TikTok (@RifasEliteMX)</p>
            <p className="underline cursor-pointer">Aviso de Privacidad y Términos de Participación</p>
          </div>
        </div>
      </footer>
    </>
  );
};