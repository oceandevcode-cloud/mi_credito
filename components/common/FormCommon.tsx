import type { FormEventHandler, ReactNode } from 'react';
import styles from '@/components/common/FormCommon.module.css';

interface FormCommonProps {
  children: ReactNode;
  onSubmit: FormEventHandler<HTMLFormElement>;
  'aria-label'?: string;
}

export function FormCommon({ children, onSubmit, ...formProps }: FormCommonProps) {
  return (
    <form className={styles.form} onSubmit={onSubmit} {...formProps}>
      {children}
    </form>
  );
}

export function FormSectionTitleCommon({ children }: { children: ReactNode }) {
  return <h2 className={styles.sectionTitle}>{children}</h2>;
}

export function FormGridCommon({ children }: { children: ReactNode }) {
  return <div className={styles.grid}>{children}</div>;
}

export function FormNoteCommon({ children }: { children: ReactNode }) {
  return <p className={styles.note}>{children}</p>;
}

export function FormActionsCommon({ children }: { children: ReactNode }) {
  return <div className={styles.actions}>{children}</div>;
}
