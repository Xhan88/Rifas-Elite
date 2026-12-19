import React, { useState } from 'react';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { Navbar } from './components/layout/Navbar';
import { HeroSection } from './components/public/HeroSection';
import { PaymentMethodsAndFaq } from './components/public/PaymentMethodsAndFaq';
import { ReceiptUploadModal } from './components/public/ReceiptUploadModal';
import { ReservationModal } from './components/public/ReservationModal';
import { TicketSelector } from './components/public/TicketSelector';
import { TicketVerifierModal } from './components/public/TicketVerifierModal';
import { useRaffleStore } from './hooks/useRaffleStore';

export default function App() {
  const store = useRaffleStore();
  const [mode, setMode] = useState<'PUBLIC' | 'ADMIN'>('PUBLIC');
  const [selectedNumbers, setSelectedNumbers] = useState<string[]>([]);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [uploadTargetResId, setUploadTargetResId] = useState<string | undefined>();
  const [isVerifierOpen, setIsVerifierOpen] = useState(false);

  const toggleNumber = (num: string) => {
    setSelectedNumbers((prev) =>
      prev.includes(num) ? prev.filter((n) => n !== num) : [...prev, num]
    );
  };

  const availableCount = store.activeTickets.filter((t) => t.status === 'AVAILABLE').length;

  if (store.isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">
        <p className="text-slate-400 text-sm animate-pulse">Cargando sorteo...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar
        mode={mode}
        setMode={setMode}
        onOpenReceiptModal={() => {
          setUploadTargetResId(undefined);
          setIsReceiptOpen(true);
        }}
        onOpenVerifierModal={() => setIsVerifierOpen(true)}
      />

      {mode === 'PUBLIC' ? (
        store.activeEvent ? (
          <main>
            <HeroSection
              event={store.activeEvent}
              availableCount={availableCount}
              onOpenReceiptModal={() => {
                setUploadTargetResId(undefined);
                setIsReceiptOpen(true);
              }}
            />

            <TicketSelector
              tickets={store.activeTickets}
              ticketPrice={store.activeEvent.ticketPrice}
              selectedNumbers={selectedNumbers}
              onToggleNumber={toggleNumber}
              onAddMultiple={(nums) =>
                setSelectedNumbers((prev) => [...new Set([...prev, ...nums])])
              }
              onClearSelection={() => setSelectedNumbers([])}
              onProceedCheckout={() => setIsCheckoutOpen(true)}
              disabled={store.activeEvent.status === 'FINISHED'}
            />

            <PaymentMethodsAndFaq depositAccounts={store.depositAccounts} />
          </main>
        ) : (
          <main className="max-w-2xl mx-auto px-6 py-24 text-center">
            <h1 className="text-2xl font-bold text-slate-100 mb-3">
              No hay ningún sorteo activo en este momento
            </h1>
            <p className="text-slate-400 mb-6">
              Crea un nuevo evento desde el panel de administración para comenzar a vender boletos.
            </p>
            <button
              onClick={() => setMode('ADMIN')}
              className="px-5 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold transition"
            >
              Ir al Panel Admin
            </button>
          </main>
        )
      ) : (
        <AdminDashboard
          events={store.events}
          activeEvent={store.activeEvent}
          onSelectEvent={store.setActiveEventId}
          tickets={store.activeTickets}
          depositAccounts={store.depositAccounts}
          onAddDepositAccount={store.addDepositAccount}
          onUpdateDepositAccount={store.updateDepositAccount}
          onDeleteDepositAccount={store.deleteDepositAccount}
          participants={store.participants}
          reservations={store.reservations}
          winners={store.winners}
          onDeleteWinner={store.deleteWinner}
          whatsappLogs={store.whatsappLogs}
          auditLogs={store.auditLogs}
          onVerifyPayment={store.verifyPayment}
          onEvaluateDraw={store.evaluateLotteryDraw}
          onCreateEvent={store.createEvent}
          onSimulateExpiration={() => store.runSilentExpirationSweep(true)}
        />
      )}

      {store.activeEvent && (
        <ReservationModal
          isOpen={isCheckoutOpen}
          onClose={() => setIsCheckoutOpen(false)}
          selectedNumbers={selectedNumbers}
          ticketPrice={store.activeEvent.ticketPrice}
          participants={store.participants}
          onConfirmReservation={async (nums, part) => {
            const result = await store.createReservation(nums, part);
            if (result.ok) setSelectedNumbers([]);
            return result;
          }}
          onProceedToUpload={(resId) => {
            setIsCheckoutOpen(false);
            setUploadTargetResId(resId);
            setIsReceiptOpen(true);
          }}
        />
      )}

      <ReceiptUploadModal
        isOpen={isReceiptOpen}
        onClose={() => setIsReceiptOpen(false)}
        reservations={store.reservations}
        initialReservationId={uploadTargetResId}
        onUploadReceipt={store.uploadReceipt}
      />

      {store.activeEvent && (
        <TicketVerifierModal
          isOpen={isVerifierOpen}
          onClose={() => setIsVerifierOpen(false)}
          event={store.activeEvent}
          tickets={store.activeTickets}
          participants={store.participants}
          reservations={store.reservations}
        />
      )}
    </div>
  );
}