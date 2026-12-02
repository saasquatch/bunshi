import { useEffect, useRef, useState } from "react";

/**
 * Returns `rendered` for the current `key`, or what the latest `start()` produced for it when that differs.
 * Deriving per key means a key change never renders the previous key's value.
 */
export function useStartedValue<T>(
  key: object,
  rendered: T,
  start: () => T,
  stop: () => void,
): T {
  const [started, setStarted] = useState<[object, T]>();
  const overridden = useRef(false);

  useEffect(() => {
    const value = start();
    // Touch state only to add or clear an override, so the common case never re-renders
    if (value !== rendered || overridden.current) {
      overridden.current = value !== rendered;
      setStarted(overridden.current ? [key, value] : undefined);
    }
    return stop;
  }, [key]);

  return started && started[0] === key ? started[1] : rendered;
}
