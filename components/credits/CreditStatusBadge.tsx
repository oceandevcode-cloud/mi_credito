import { BadgeCommon, type BadgeTone } from '@/components/common/BadgeCommon';
import { STATUS_LABELS } from '@/constants/credits/creditStatus';
import type { CreditStatus } from '@/types/credit';

const STATUS_TONES: Record<CreditStatus, BadgeTone> = {
  settled: 'success',
  overdue: 'danger',
  due: 'warning',
  scheduled: 'info',
};

interface CreditStatusBadgeProps {
  status: CreditStatus;
}

export function CreditStatusBadge({ status }: CreditStatusBadgeProps) {
  return <BadgeCommon tone={STATUS_TONES[status]}>{STATUS_LABELS[status]}</BadgeCommon>;
}
