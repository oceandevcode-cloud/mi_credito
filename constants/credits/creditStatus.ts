import type { CreditStatus } from '@/types/credit';

export const STATUS_LABELS: Record<CreditStatus, string> = {
  settled: 'Liquidado',
  overdue: 'Vencido',
  due: 'Vence hoy',
  scheduled: 'Programado',
};

export const STATUS_OPTIONS: CreditStatus[] = ['due', 'overdue', 'scheduled', 'settled'];
