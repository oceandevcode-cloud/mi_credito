import type { Promoter } from '../../types/credit.ts';

/** Directory search and municipality filter, mirrored in the URL. */
export interface PromoterFilters {
  query: string;
  municipality: string;
}

export const EMPTY_PROMOTER_FILTERS: PromoterFilters = {
  query: '',
  municipality: '',
};

function uniqueSorted(values: Array<string | null | undefined>): string[] {
  return Array.from(new Set(values.filter((value): value is string => Boolean(value))))
    .sort((first, second) => first.localeCompare(second, 'es-MX'));
}

export function getPromoterFilterOptions(promoters: Promoter[]): { municipalities: string[] } {
  return {
    municipalities: uniqueSorted(promoters.map(promoter => promoter.municipality)),
  };
}

export function parsePromoterFilters(params: { get(name: string): string | null }): PromoterFilters {
  return {
    query: params.get('q') ?? '',
    municipality: params.get('municipio') ?? '',
  };
}

/** Returns `''` or a normalized query string (`?q=...&municipio=...`). */
export function buildPromoterSearch(filters: PromoterFilters): string {
  const params = new URLSearchParams();
  if (filters.query) params.set('q', filters.query);
  if (filters.municipality) params.set('municipio', filters.municipality);

  const search = params.toString();
  return search ? `?${search}` : '';
}

/** Matches name, folio, CURP, phone or municipality and applies the municipality filter. */
export function filterPromoters(promoters: Promoter[], filters: PromoterFilters): Promoter[] {
  const query = filters.query.trim().toLowerCase();

  return promoters.filter(promoter => {
    if (filters.municipality && promoter.municipality !== filters.municipality) return false;
    if (!query) return true;

    return [promoter.name, promoter.id, promoter.curp, promoter.phone, promoter.municipality].some(value =>
      value.toLowerCase().includes(query),
    );
  });
}
