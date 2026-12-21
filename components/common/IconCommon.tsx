import type { IconName } from '@/types/icon';

const ICON_PATHS: Record<IconName, string> = {
  logo: 'M3 19V5m6 14v-6m6 6V9m6 10V3',
  portfolio: 'M3 6h18v13H3z M3 10h18 M7 15h4',
  newClient: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21v-2a4 4 0 0 1 4-4h6m5-2v8m-4-4h8',
  promoters: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M19 8v6m3-3h-6',
  payments: 'M4 4h16v16H4z M8 9h8m-8 5h8',
  requests: 'M5 3h14v18H5z M8 8h8m-8 4h8m-8 4h4',
  banks: 'm3 8 9-5 9 5H3zm2 3v6m7-6v6m7-6v6M3 21h18',
  settings: 'M4 6h16M4 12h16M4 18h16M8 4v4m8 2v4M9 16v4',
  search: 'M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14zm5-2 6 6',
  arrow: 'M5 12h14m-5-5 5 5-5 5',
  arrowLeft: 'M19 12H5m5-5-5 5 5 5',
  plus: 'M12 5v14M5 12h14',
  menu: 'M4 6h16M4 12h16M4 18h16',
  close: 'm6 6 12 12M18 6 6 18',
  chevronDown: 'm6 9 6 6 6-6',
  clock: 'M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0z',
  alert: 'm21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z M12 9v4m0 4h.01',
  check: 'm5 12.5 4.5 4.5L19 7',
};

interface IconCommonProps {
  name: IconName;
  size?: number;
  className?: string;
}

export function IconCommon({ name, size = 19, className }: IconCommonProps) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d={ICON_PATHS[name]} />
    </svg>
  );
}
