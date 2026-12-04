import { Participant, RaffleEvent, Reservation, Ticket } from '../types/raffle';

export const MEXICAN_STATES = [
  'Aguascalientes', 'Baja California', 'Baja California Sur', 'Campeche', 'Chiapas',
  'Chihuahua', 'Ciudad de México', 'Coahuila', 'Colima', 'Durango', 'Estado de México',
  'Guanajuato', 'Guerrero', 'Hidalgo', 'Jalisco', 'Michoacán', 'Morelos', 'Nayarit',
  'Nuevo León', 'Oaxaca', 'Puebla', 'Querétaro', 'Quintana Roo', 'San Luis Potosí',
  'Sinaloa', 'Sonora', 'Tabasco', 'Tamaulipas', 'Tlaxcala', 'Veracruz', 'Yucatán', 'Zacatecas'
];

export const INITIAL_PARTICIPANTS: Record<string, Participant> = {
  '3312345678': {
    whatsapp: '3312345678',
    firstName: 'Carlos Alejandro',
    lastName: 'Mendoza Ruiz',
    state: 'Jalisco',
    registeredAt: '2026-09-14 11:20'
  },
  '5598765432': {
    whatsapp: '5598765432',
    firstName: 'Sofía Valentina',
    lastName: 'Torres Herrera',
    state: 'Ciudad de México',
    registeredAt: '2026-10-02 18:45'
  }
};

export const INITIAL_EVENT: RaffleEvent = {
  id: 'EVT-2026-01',
  title: 'Gran Sorteo Cheyenne ZR2 2026 + $150,000 MXN',
  subtitle: 'Basado en el Premio Mayor de la Lotería Nacional de México',
  ticketPrice: 350,
  totalTickets: 200,
  digits: 4,
  heroImage: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1400&q=80',
  prizeImages: [
    'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=800&q=80'
  ],
  prizesDescription: [
    '1er Lugar: Chevrolet Cheyenne ZR2 4x4 Modelo 2026 Factura Original',
    'Bono Adicional: $150,000 MXN libres en transferencia directa'
  ],
  status: 'ACTIVE'
};

export function generateTickets(count: number, digits = 4): Ticket[] {
  const list: Ticket[] = [];
  for (let i = 0; i < count; i++) {
    const num = String(i).padStart(digits, '0');
    let status: Ticket['status'] = 'AVAILABLE';
    let reservationId: string | undefined;

    if (['0007', '0024', '0088', '0150'].includes(num)) {
      status = 'PAID';
      reservationId = 'RES-SEED-01';
    } else if (['0015', '0042'].includes(num)) {
      status = 'PENDING_VERIFICATION';
      reservationId = 'RES-SEED-02';
    }

    list.push({ number: num, status, reservationId });
  }
  return list;
}

export const INITIAL_RESERVATIONS: Reservation[] = [
  {
    id: 'RES-SEED-01',
    eventId: 'EVT-2026-01',
    participantWhatsapp: '3312345678',
    ticketNumbers: ['0007', '0024', '0088', '0150'],
    totalAmount: 1400,
    createdAt: Date.now() - 86400000,
    expiresAt: Date.now() - 75600000,
    paymentMethod: 'SPEI',
    receiptFileName: 'comprobante_spei_bbva_001.jpg',
    receiptUploadedAt: '2026-11-26 14:12',
    status: 'PAID'
  },
  {
    id: 'RES-SEED-02',
    eventId: 'EVT-2026-01',
    participantWhatsapp: '5598765432',
    ticketNumbers: ['0015', '0042'],
    totalAmount: 700,
    createdAt: Date.now() - 1800000,
    expiresAt: Date.now() + 9000000,
    paymentMethod: 'SPIN_OXXO',
    receiptFileName: 'ticket_spin_oxxo_994.png',
    receiptUploadedAt: '2026-11-27 22:30',
    status: 'PENDING_VERIFICATION'
  }
];
