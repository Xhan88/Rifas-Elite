import { FilterMode, Ticket } from '../types/raffle';

export function filterTickets(tickets: Ticket[], query: string, mode: FilterMode): Ticket[] {
  const clean = query.trim();
  if (!clean) return tickets;

  return tickets.filter((t) => {
    switch (mode) {
      case 'EQUALS':
        return t.number === clean;
      case 'STARTS_WITH':
        return t.number.startsWith(clean);
      case 'ENDS_WITH':
        return t.number.endsWith(clean);
      case 'CONTAINS':
      default:
        return t.number.includes(clean);
    }
  });
}

export function pickRandomAvailable(tickets: Ticket[], quantity: number, exclude: string[]): string[] {
  const pool = tickets
    .filter((t) => t.status === 'AVAILABLE' && !exclude.includes(t.number))
    .map((t) => t.number);

  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, quantity);
}

export function formatRemainingTime(expiresAt: number, now: number): string {
  const diff = Math.max(0, expiresAt - now);
  const hrs = Math.floor(diff / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
