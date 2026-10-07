import { useEffect, useRef, useState } from 'react';
import { MIN_QUERY_LENGTH, searchCities, type CitySuggestion } from '../../services/locationService';

const DEBOUNCE_MS = 300;

/** Debounced city autocomplete. Responses that arrive out of order are dropped. */
export function useLocationSearch(query: string) {
  const [results, setResults] = useState<CitySuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const latestRequest = useRef(0);

  const trimmed = query.trim();
  const active = trimmed.length >= MIN_QUERY_LENGTH;

  useEffect(() => {
    const requestId = ++latestRequest.current;

    if (!active) {
      setResults([]);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    const timer = setTimeout(() => {
      searchCities(trimmed)
        .then((found) => {
          if (requestId !== latestRequest.current) return;
          setResults(found);
          setError(null);
        })
        .catch((err: unknown) => {
          if (requestId !== latestRequest.current) return;
          setResults([]);
          setError(err instanceof Error ? err.message : 'Search failed. Please try again.');
        })
        .finally(() => {
          if (requestId === latestRequest.current) setLoading(false);
        });
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [trimmed, active]);

  return { results, loading, error, active };
}
