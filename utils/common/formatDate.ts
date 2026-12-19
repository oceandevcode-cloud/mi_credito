const shortDateFormatter = new Intl.DateTimeFormat('es-MX', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

const longDateFormatter = new Intl.DateTimeFormat('es-MX', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

export function formatShortDate(date: string): string {
  return shortDateFormatter.format(new Date(date));
}

export function formatLongDate(date: string): string {
  return longDateFormatter.format(new Date(date));
}
