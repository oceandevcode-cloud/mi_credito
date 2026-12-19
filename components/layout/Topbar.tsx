'use client';

import { ROLE_IDS, ROLES } from '@/constants/common/roles';
import { useCreditApp } from '@/hooks/common/useCreditApp';
import styles from '@/components/layout/Topbar.module.css';

interface TopbarProps {
  activeLabel: string;
}

export function Topbar({ activeLabel }: TopbarProps) {
  const { roleId, switchRole } = useCreditApp();

  return (
    <header className={styles.topbar}>
      <p className={styles.breadcrumb}>
        <span>Panel administrativo</span>
        <span aria-hidden="true">/</span>
        <strong>{activeLabel}</strong>
      </p>
      <div className={styles.roleControl} role="group" aria-label="Rol de prueba">
        <span className={styles.roleLabel} aria-hidden="true">
          Rol de prueba
        </span>
        {ROLE_IDS.map(nextRoleId => (
          <button
            key={nextRoleId}
            type="button"
            className={styles.roleButton}
            aria-pressed={roleId === nextRoleId}
            onClick={() => switchRole(nextRoleId)}
          >
            {ROLES[nextRoleId].name}
          </button>
        ))}
      </div>
    </header>
  );
}
