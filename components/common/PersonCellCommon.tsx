import { getInitials } from '@/utils/common/getInitials';
import styles from '@/components/common/PersonCellCommon.module.css';

interface PersonCellCommonProps {
  name: string;
  meta?: string;
  showInitials?: boolean;
}

export function PersonCellCommon({ name, meta, showInitials = true }: PersonCellCommonProps) {
  return (
    <div className={styles.person}>
      {showInitials && <span className={styles.initials} aria-hidden="true">{getInitials(name)}</span>}
      <span className={styles.text}>
        <span className={styles.name}>{name}</span>
        {meta && <span className={styles.meta}>{meta}</span>}
      </span>
    </div>
  );
}
