import Link from 'next/link';
import type { ReactNode } from 'react';
import type { IconName } from '@/types/icon';
import { classNames } from '@/utils/common/classNames';
import { IconCommon } from '@/components/common/IconCommon';
import styles from '@/components/common/ButtonCommon.module.css';
import type { ButtonVariant } from '@/components/common/ButtonCommon';

interface ButtonLinkCommonProps {
  href: string;
  variant?: ButtonVariant;
  size?: 'default' | 'small';
  icon?: IconName;
  iconPosition?: 'start' | 'end';
  className?: string;
  'aria-label'?: string;
  children: ReactNode;
}

export function ButtonLinkCommon({
  href,
  variant = 'secondary',
  size = 'default',
  icon,
  iconPosition = 'start',
  className,
  children,
  ...linkProps
}: ButtonLinkCommonProps) {
  const iconElement = icon ? <IconCommon name={icon} size={size === 'small' ? 15 : 17} className={styles.icon} /> : null;

  return (
    <Link
      href={href}
      className={classNames(styles.button, styles[variant], size === 'small' && styles.small, className)}
      {...linkProps}
    >
      {iconPosition === 'start' && iconElement}
      {children}
      {iconPosition === 'end' && iconElement}
    </Link>
  );
}
