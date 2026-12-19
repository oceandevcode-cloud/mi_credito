import { BadgeCommon, type BadgeTone } from '@/components/common/BadgeCommon';
import type { Credit } from '@/types/credit';

interface ClientStatusBadgeProps {
  credit: Credit;
}

export function ClientStatusBadge({ credit }: ClientStatusBadgeProps) {
  let tone: BadgeTone = 'info';
  let label = 'Activo';

  if (credit.pending) {
    tone = 'warning';
    label = 'Pendiente de activación';
  } else if (credit.balance <= 0) {
    tone = 'success';
    label = 'Liquidado';
  }

  return <BadgeCommon tone={tone}>{label}</BadgeCommon>;
}
