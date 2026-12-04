export type TicketStatus = 'AVAILABLE' | 'PENDING_VERIFICATION' | 'PAID';

export type FilterMode = 'CONTAINS' | 'EQUALS' | 'STARTS_WITH' | 'ENDS_WITH';

export interface Participant {
  whatsapp: string;
  firstName: string;
  lastName: string;
  state: string;
  registeredAt: string;
}

export interface Ticket {
  number: string;
  status: TicketStatus;
  reservationId?: string;
}

export interface Reservation {
  id: string;
  eventId: string;
  participantWhatsapp: string;
  ticketNumbers: string[];
  totalAmount: number;
  createdAt: number;
  expiresAt: number;
  paymentMethod?: 'SPEI' | 'SPIN_OXXO';
  receiptFileName?: string;
  receiptUploadedAt?: string;
  status: 'PENDING_VERIFICATION' | 'PAID' | 'REJECTED' | 'EXPIRED';
  rejectionReason?: string;
}

export interface RaffleEvent {
  id: string;
  title: string;
  subtitle: string;
  ticketPrice: number;
  totalTickets: number;
  digits: number;
  heroImage: string;
  prizeImages: string[];
  prizesDescription: string[];
  status: 'ACTIVE' | 'FINISHED';
  winningNumber?: string;
  winnerWhatsapp?: string;
  finishedAt?: string;
}

export interface WhatsappLog {
  id: string;
  type: 'APARTADO_REALIZADO' | 'PAGO_CONFIRMADO' | 'PAGO_RECHAZADO';
  to: string;
  message: string;
  sentAt: string;
}

export interface AuditLog {
  id: string;
  actor: string;
  action: string;
  details: string;
  timestamp: string;
}
