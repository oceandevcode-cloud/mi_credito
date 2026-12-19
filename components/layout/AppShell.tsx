'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { findSectionKeyByPath, getSectionLabel, getVisibleSections, isSectionAllowed } from '@/constants/common/sections';
import { useCreditApp } from '@/hooks/common/useCreditApp';
import { classNames } from '@/utils/common/classNames';
import { PaymentDialog } from '@/components/payments/PaymentDialog';
import { Sidebar } from '@/components/layout/Sidebar';
import { Topbar } from '@/components/layout/Topbar';
import styles from '@/components/layout/AppShell.module.css';

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { role, notice, paymentTarget } = useCreditApp();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const sectionKey = findSectionKeyByPath(pathname);
  const isAllowed = isSectionAllowed(role, sectionKey);

  // Routes outside the current role's sections fall back to the portfolio.
  useEffect(() => {
    if (!isAllowed) router.replace('/');
  }, [isAllowed, router]);

  if (!isAllowed || !sectionKey) return null;

  const activeLabel = getSectionLabel(sectionKey, role);
  const visibleSections = getVisibleSections(role);

  return (
    <div className={styles.shell}>
      <a href="#contenido" className={styles.skipLink}>
        Saltar al contenido
      </a>
      <Sidebar
        navigationItems={visibleSections}
        role={role}
        isMenuOpen={isMenuOpen}
        onToggleMenu={() => setIsMenuOpen(open => !open)}
        onCloseMenu={() => setIsMenuOpen(false)}
      />
      <div className={styles.workspace}>
        <Topbar activeLabel={activeLabel} />
        <main id="contenido" className={styles.main} tabIndex={-1}>
          <div
            className={styles.noticeRegion}
            aria-live="polite"
            role={notice?.tone === 'error' ? 'alert' : 'status'}
          >
            {notice && !paymentTarget && (
              <p className={classNames(styles.notice, notice.tone === 'error' && styles.noticeError)}>
                {notice.message}
              </p>
            )}
          </div>
          {children}
        </main>
      </div>
      <PaymentDialog />
    </div>
  );
}
