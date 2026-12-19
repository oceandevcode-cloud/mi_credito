'use client';

import { useCreditApp } from '@/hooks/common/useCreditApp';
import { getInitials } from '@/utils/common/getInitials';
import styles from '@/components/layout/SidebarProfile.module.css';

export function SidebarProfile() {
  const { role } = useCreditApp();

  return (
    <div className={styles.profile}>
      <span className={styles.avatar} aria-hidden="true">{getInitials(role.name)}</span>
      <span>{role.name}</span>
    </div>
  );
}
