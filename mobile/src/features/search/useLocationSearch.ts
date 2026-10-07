import { useEffect, useState } from 'react';
import { MIN_QUERY_LENGTH, searchCities, type CitySuggestion } from '../../services/locationService';

const DEBOUNCE_MS = 300;

type SearchResult = { query: string; results: CitySuggestion[]; error: string | null };

/** Debounced city autocomplete. Responses for a superseded query are dropped. */
export function useLocationSearch(query: string) {
  const [last, setLast] = useState<SearchResult>({ query: '', results: [], error: null });

  const trimmed = query.trim();
  const active = trimmed.length >= MIN_QUERY_LENGTH;

  useEffect(() => {
    if (!active) return;
    let superseded = false;

    const timer = setTimeout(() => {
      searchCities(trimmed)
        .then((results) => {
          if (!superseded) setLast({ query: trimmed, results, error: null });
        })
        .catch((err: unknown) => {
          if (superseded) return;
          const error = err instanceof Error ? err.message : 'Search failed. Please try again.';
          setLast({ query: trimmed, results: [], error });
        });
    }, DEBOUNCE_MS);

    return () => {
      superseded = true;
      clearTimeout(timer);
    };
  }, [trimmed, active]);

  const settled = last.query === trimmed;
  return {
    // While a new query is loading, keep showing the previous results.
    results: active ? last.results : [],
    loading: active && !settled,
    error: active && settled ? last.error : null,
    active,
  };
}
