'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';

function buildSearchUrl(pathname: string, value: string): string {
  const nextParams = new URLSearchParams(window.location.search);

  if (value) nextParams.set('q', value);
  else nextParams.delete('q');

  const queryString = nextParams.toString();
  return queryString ? `${pathname}?${queryString}` : pathname;
}

/**
 * Keeps the client directory search in the URL (?q=).
 * Local state drives the input immediately; the URL updates with history.replaceState.
 */
export function useClientSearch() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get('q') ?? '';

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
      window.history.replaceState(null, '', buildSearchUrl(pathname, value));
    },
    [pathname],
  );

  return { searchQuery, setSearchQuery };
}
