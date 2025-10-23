import { useEffect, useRef, useState } from "react";

/**
 * Gir deg:
 * - debouncedValue: verdi som “fyrer” etter delay (for søk)
 * - visualLoading: spinner som føles smooth (viser litt lenger enn API-loading)
 *
 * @param value input (søketekst)
 * @param apiLoading loading-status fra nettverkskall (GraphQL, fetch, etc.)
 * @param debounceMs ventetid før vi “fyrer” søket
 * @param minSpinnerMs minimum hvor lenge vi viser spinner (føles bedre)
 */
export function useDebouncedSearch<T extends string>(
  value: T,
  apiLoading: boolean,
  debounceMs = 300,
  minSpinnerMs = 500,
) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  const [visualLoading, setVisualLoading] = useState(false);
  const hideTimer = useRef<number | null>(null);
  const debounceTimer = useRef<number | null>(null);

  // Debounce: oppdater debouncedValue etter debounceMs
  useEffect(() => {
    if (debounceTimer.current) window.clearTimeout(debounceTimer.current);
    debounceTimer.current = window.setTimeout(() => {
      setDebouncedValue(value);
    }, debounceMs) as unknown as number;

    return () => {
      if (debounceTimer.current) window.clearTimeout(debounceTimer.current);
    };
  }, [value, debounceMs]);

  // Smooth spinner basert på API-loading
  useEffect(() => {
    if (apiLoading) {
      setVisualLoading(true);
      if (hideTimer.current) {
        window.clearTimeout(hideTimer.current);
        hideTimer.current = null;
      }
    } else if (visualLoading) {
      hideTimer.current = window.setTimeout(() => {
        setVisualLoading(false);
      }, minSpinnerMs) as unknown as number;
    }

    return () => {
      if (hideTimer.current) window.clearTimeout(hideTimer.current);
    };
  }, [apiLoading, visualLoading, minSpinnerMs]);

  return { debouncedValue, visualLoading };
}
