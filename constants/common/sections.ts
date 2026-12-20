import type { IconName } from '@/types/icon';
import type { NavigationItem, Role, SectionKey } from '@/types/roles';

interface SectionConfig {
  path: string;
  icon: IconName;
  label: (role: Role) => string;
  /** Allowed route that is reached from its parent section instead of the nav. */
  hidden?: boolean;
}

const SECTION_CONFIG: Record<SectionKey, SectionConfig> = {
  portfolio: {
    path: '/',
    icon: 'portfolio',
    label: role => (role.scope.type === 'all' ? 'Cartera general' : 'Mi cartera'),
  },
  clients: {
    path: '/clients',
    icon: 'newClient',
    label: () => 'Clientes',
  },
  'new-client': {
    path: '/clients/new',
    icon: 'newClient',
    label: () => 'Registrar cliente',
    hidden: true,
  },
  requests: {
    path: '/requests',
    icon: 'requests',
    label: role => (role.can.activateCredits ? 'Activar créditos' : 'Mis solicitudes'),
  },
  payments: {
    path: '/payments',
    icon: 'payments',
    label: role => (role.scope.type === 'all' ? 'Movimientos' : 'Mis cobros'),
  },
  promoters: {
    path: '/promoters',
    icon: 'promoters',
    label: () => 'Alta de ejecutivos',
  },
  products: {
    path: '/products',
    icon: 'settings',
    label: () => 'Productos',
  },
  banks: {
    path: '/banks',
    icon: 'banks',
    label: () => 'Bancos',
  },
};

export function getVisibleSections(role: Role): NavigationItem[] {
  return role.sections
    .filter(key => !SECTION_CONFIG[key].hidden)
    .map(key => {
      const config = SECTION_CONFIG[key];
      return {
        key,
        path: config.path,
        icon: config.icon,
        label: config.label(role),
      };
    });
}

/** Returns the section that owns a pathname (longest path wins). */
export function findSectionKeyByPath(pathname: string): SectionKey | null {
  const matchedEntry = (Object.entries(SECTION_CONFIG) as Array<[SectionKey, SectionConfig]>)
    .filter(([, config]) => config.path !== '/')
    .sort(([, firstConfig], [, secondConfig]) => secondConfig.path.length - firstConfig.path.length)
    .find(([, config]) => pathname === config.path || pathname.startsWith(`${config.path}/`));

  if (matchedEntry) return matchedEntry[0];
  return pathname === '/' ? 'portfolio' : null;
}

export function isSectionAllowed(role: Role, key: SectionKey | null): boolean {
  return key !== null && role.sections.includes(key);
}
