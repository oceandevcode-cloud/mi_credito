import type { Credit } from '@/types/credit';
import { DEMO_TODAY } from '@/data/demoData';

interface SampleCreditRow {
  id: string;
  name: string;
  promoter: string;
  product: string;
  principal: number;
  installment: number;
  term: number;
  balance: number;
  startDate: string;
  dueDate: string;
  paymentNumber: number;
}

const SAMPLE_CREDIT_ROWS: SampleCreditRow[] = [
  { id: 'MC-1048', name: 'Mariana Torres', promoter: 'Ana Ruiz', product: 'Semanal', principal: 4000, installment: 620, term: 10, balance: 3720, startDate: '2026-11-06', dueDate: DEMO_TODAY, paymentNumber: 5 },
  { id: 'MC-1047', name: 'Jorge Méndez', promoter: 'Luis Vega', product: 'Diario', principal: 2500, installment: 125, term: 28, balance: 1875, startDate: '2026-11-23', dueDate: DEMO_TODAY, paymentNumber: 14 },
  { id: 'MC-1046', name: 'Elena Navarro', promoter: 'Ana Ruiz', product: 'Bisemanal', principal: 5000, installment: 775, term: 10, balance: 4650, startDate: '2026-10-01', dueDate: '2026-12-10', paymentNumber: 5 },
  { id: 'MC-1045', name: 'Daniela Castro', promoter: 'Luis Vega', product: 'Semanal', principal: 3000, installment: 402, term: 10, balance: 2814, startDate: '2026-11-16', dueDate: '2026-12-14', paymentNumber: 4 },
  { id: 'MC-1044', name: 'Ricardo Salas', promoter: 'Ana Ruiz', product: 'Diario', principal: 2000, installment: 100, term: 28, balance: 1400, startDate: '2026-11-23', dueDate: '2026-12-14', paymentNumber: 15 },
];

const BANK_BY_PROMOTER: Record<string, string> = {
  'Ana Ruiz': 'Choapas',
  'Luis Vega': 'Agua Dulce',
};

export const SAMPLE_CREDITS: Credit[] = SAMPLE_CREDIT_ROWS.map(row => ({
  ...row,
  bank: BANK_BY_PROMOTER[row.promoter] ?? null,
  dueDate: row.dueDate,
  pending: false,
}));
