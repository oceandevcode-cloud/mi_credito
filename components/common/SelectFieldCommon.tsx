import type { ReactNode, SelectHTMLAttributes } from 'react';
import styles from '@/components/common/TextFieldCommon.module.css';

interface SelectFieldCommonProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  hint?: string;
  children: ReactNode;
}

export function SelectFieldCommon({ label, hint, id, children, ...selectProps }: SelectFieldCommonProps) {
  const selectId = id ?? selectProps.name;

  return (
    <label className={styles.field} htmlFor={selectId}>
      <span className={styles.label}>{label}</span>
      <select id={selectId} className={styles.input} {...selectProps}>
        {children}
      </select>
      {hint && <span className={styles.hint}>{hint}</span>}
    </label>
  );
}
