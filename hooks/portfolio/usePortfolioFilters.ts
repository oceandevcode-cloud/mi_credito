'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { STATUS_OPTIONS } from '@/constants/credits/creditStatus';
import type { CreditStatusFilter } from '@/types/credit';

function parseStatus(value: string | null): CreditStatusFilter {
  return STATUS_OPTIONS.find(status => status === value) ?? '';
}

function buildFilterUrl(pathname: string, updates: { q?: string; estado?: string }): string {
  const nextParams = new URLSearchParams(window.location.search);

  if ('q' in updates) {
    if (updates.q) nextParams.set('q', updates.q);
    else nextParams.delete('q');
  }

  if ('estado' in updates) {
    if (updates.estado) nextParams.set('estado', updates.estado);
    else nextParams.delete('estado');
  }

  const queryString = nextParams.toString();
  return queryString ? `${pathname}?${queryString}` : pathname;
}

/**
 * Keeps the portfolio search and status filter in the URL (?q=&estado=).
 * The search input is controlled locally so fast typing never waits on the
 * router, while the URL is updated synchronously with history.replaceState.
 */
export function usePortfolioFilters() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get('q') ?? '';
  const statusFilter = parseStatus(searchParams.get('estado'));

  const [searchQuery, setSearchQueryState] = useState(urlQuery);
  const searchQueryRef = useRef(urlQuery);
  // Values written by this hook can arrive later from the router; they are not external changes.
  const writtenQueriesRef = useRef(new Set<string>());

  useEffect(() => {
    if (urlQuery === searchQueryRef.current) return;
    if (writtenQueriesRef.current.has(urlQuery)) return;

    writtenQueriesRef.current.clear();
    searchQueryRef.current = urlQuery;
    setSearchQueryState(urlQuery);
  }, [urlQuery]);

  const setSearchQuery = useCallback(
    (value: string) => {
      writtenQueriesRef.current.add(value);
      searchQueryRef.current = value;
      setSearchQueryState(value);
      window.history.replaceState(null, '', buildFilterUrl(pathname, { q: value }));
    },
    [pathname],
  );

  const setStatusFilter = useCallback(
    (value: CreditStatusFilter) => {
      window.history.replaceState(null, '', buildFilterUrl(pathname, { estado: value }));
    },
    [pathname],
  );

  return { searchQuery, statusFilter, setSearchQuery, setStatusFilter };
}
