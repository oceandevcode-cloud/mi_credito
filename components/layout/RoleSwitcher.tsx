'use client';

import { ROLE_IDS, ROLES } from '@/constants/common/roles';
import { useCreditApp } from '@/hooks/common/useCreditApp';
import styles from '@/components/layout/RoleSwitcher.module.css';

export function RoleSwitcher() {
  const { roleId, switchRole } = useCreditApp();

  return (
    <div className={styles.control} role="group" aria-label="Cambiar perfil">
      {ROLE_IDS.map(nextRoleId => (
        <button
          key={nextRoleId}
          type="button"
          className={styles.button}
          aria-pressed={roleId === nextRoleId}
          onClick={() => switchRole(nextRoleId)}
        >
          {ROLES[nextRoleId].name}
        </button>
      ))}
    </div>
  );
}
