import type { InputHTMLAttributes } from 'react';
import styles from '@/components/common/TextFieldCommon.module.css';

interface TextFieldCommonProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
}

export function TextFieldCommon({ label, hint, id, ...inputProps }: TextFieldCommonProps) {
  const inputId = id ?? inputProps.name;

  return (
    <label className={styles.field} htmlFor={inputId}>
      <span className={styles.label}>{label}</span>
      <input id={inputId} className={styles.input} {...inputProps} />
      {hint && <span className={styles.hint}>{hint}</span>}
    </label>
  );
}
