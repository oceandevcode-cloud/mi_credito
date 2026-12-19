import type { ReactNode } from 'react';
import { classNames } from '@/utils/common/classNames';
import styles from '@/components/common/BadgeCommon.module.css';

export type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

interface BadgeCommonProps {
  tone?: BadgeTone;
  children: ReactNode;
}

export function BadgeCommon({ tone = 'neutral', children }: BadgeCommonProps) {
  return <span className={classNames(styles.badge, styles[tone])}>{children}</span>;
}
