import type { ButtonHTMLAttributes } from 'react';
import type { IconName } from '@/types/icon';
import { classNames } from '@/utils/common/classNames';
import { IconCommon } from '@/components/common/IconCommon';
import styles from '@/components/common/ButtonCommon.module.css';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';

interface ButtonCommonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: 'default' | 'small';
  icon?: IconName;
  iconPosition?: 'start' | 'end';
}

export function ButtonCommon({
  variant = 'secondary',
  size = 'default',
  icon,
  iconPosition = 'start',
  className,
  children,
  type = 'button',
  ...buttonProps
}: ButtonCommonProps) {
  const iconElement = icon ? <IconCommon name={icon} size={size === 'small' ? 15 : 17} className={styles.icon} /> : null;

  return (
    <button
      type={type}
      className={classNames(styles.button, styles[variant], size === 'small' && styles.small, className)}
      {...buttonProps}
    >
      {iconPosition === 'start' && iconElement}
      {children}
      {iconPosition === 'end' && iconElement}
    </button>
  );
}
