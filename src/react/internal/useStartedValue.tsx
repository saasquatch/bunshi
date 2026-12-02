import { useEffect, useState } from "react";

/**
 * Returns `rendered` for the current `key`, or what `start()` produced for it when that differs.
 * Deriving per key means a key change never renders the previous key's value.
 */
export function useStartedValue<T>(
  key: object,
  rendered: T,
  start: () => T,
  stop: () => void,
): T {
  const [started, setStarted] = useState<{ key: object; value: T }>();

  useEffect(() => {
    const value = start();
    if (value !== rendered) setStarted({ key, value });
    return () => stop();
  }, [key]);

  return started?.key === key ? started.value : rendered;
}
