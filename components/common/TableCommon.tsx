import type { ReactNode } from 'react';
import styles from '@/components/common/TableCommon.module.css';

interface TableCommonProps {
  label: string;
  header: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  isEmpty?: boolean;
  emptyMessage?: string;
  className?: string;
}

/** Shared data table: horizontal scroll on desktop and labeled cards on mobile. */
export function TableCommon({
  label,
  header,
  children,
  footer,
  isEmpty = false,
  emptyMessage = 'No hay información para mostrar.',
  className,
}: TableCommonProps) {
  return (
    <div className={className}>
      <div className={styles.scroll}>
        <table className={styles.table} aria-label={label}>
          <thead>{header}</thead>
          <tbody>{children}</tbody>
        </table>
        {isEmpty && <p className={styles.empty}>{emptyMessage}</p>}
      </div>
      {footer && <p className={styles.footer}>{footer}</p>}
    </div>
  );
}
