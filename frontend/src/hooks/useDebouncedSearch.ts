import { useEffect, useRef, useState } from "react";

/**
 * Provides:
 * - debouncedValue: value that "fires" after a delay (for search)
 * - visualLoading: a spinner that feels smooth (shows slightly longer than API loading)
 *
 * @param value input (search text)
 * @param apiLoading loading status from network calls (GraphQL, fetch, etc.)
 * @param debounceMs delay before triggering the search
 * @param minSpinnerMs minimum duration to display the spinner (for smoother UX)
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

  // Debounce: update debouncedValue after debounceMs
  useEffect(() => {
    if (debounceTimer.current) window.clearTimeout(debounceTimer.current);
    debounceTimer.current = window.setTimeout(() => {
      setDebouncedValue(value);
    }, debounceMs) as unknown as number;

    return () => {
      if (debounceTimer.current) window.clearTimeout(debounceTimer.current);
    };
  }, [value, debounceMs]);

  // Smooth spinner behavior based on API loading state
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
