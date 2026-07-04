import { useEffect, useState } from 'react';

/**
 * Returns `value` after it has been stable for `delayMs`. Used to hold back
 * search queries until the user pauses typing, so RTK Query caches whole
 * search terms instead of every keystroke.
 */
export function useDebouncedValue<T>(value: T, delayMs = 350): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
