'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { IconCommon } from '@/components/common/IconCommon';
import type { NavigationItem, Role } from '@/types/roles';
import styles from '@/components/layout/Sidebar.module.css';

interface SidebarProps {
  navigationItems: NavigationItem[];
  role: Role;
  isMenuOpen: boolean;
  onToggleMenu: () => void;
  onCloseMenu: () => void;
}

export function Sidebar({ navigationItems, role, isMenuOpen, onToggleMenu, onCloseMenu }: SidebarProps) {
  const pathname = usePathname();
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // Escape closes the mobile menu from anywhere, even when the toggle was tapped without focus.
  useEffect(() => {
    if (!isMenuOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      onCloseMenu();
      menuButtonRef.current?.focus();
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isMenuOpen, onCloseMenu]);

  function isActivePath(path: string): boolean {
    if (path === '/') return pathname === '/';
    return pathname === path || pathname.startsWith(`${path}/`);
  }

  return (
    <aside className={styles.sidebar}>
      <div className={styles.header}>
        <Link href="/" className={styles.brand} onClick={onCloseMenu}>
          <span className={styles.brandMark}>
            <IconCommon name="logo" size={20} />
          </span>
          <span className={styles.brandName}>
            micrédito<span className={styles.brandDot}>.</span>
          </span>
        </Link>
        <button
          ref={menuButtonRef}
          type="button"
          className={styles.menuToggle}
          aria-controls="operations-menu"
          aria-expanded={isMenuOpen}
          aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
          onClick={onToggleMenu}
        >
          <IconCommon name={isMenuOpen ? 'close' : 'menu'} size={20} />
        </button>
      </div>

      <nav
        id="operations-menu"
        className={isMenuOpen ? `${styles.nav} ${styles.menuOpen}` : styles.nav}
        aria-label="Operación"
      >
        <p className={styles.navLabel}>Operación</p>
        <ul className={styles.navList}>
          {navigationItems.map(item => (
            <li key={item.key}>
              <Link
                href={item.path}
                className={styles.navLink}
                aria-current={isActivePath(item.path) ? 'page' : undefined}
                onClick={onCloseMenu}
              >
                <IconCommon name={item.icon} size={18} />
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className={styles.session}>
        <span className={styles.avatar} aria-hidden="true">
          {role.name.charAt(0)}
        </span>
        <div>
          <b>{role.name}</b>
          <small>Sesión de demostración</small>
        </div>
      </div>
    </aside>
  );
}
