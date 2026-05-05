"use client";

import { useEffect, useState } from "react";

/**
 * Returns the current timestamp, updating every `intervalMs` so components
 * depending on time (expiry badges etc.) stay fresh. SSR-safe via a stable
 * initial value of 0 that updates after mount.
 */
export function useNow(intervalMs = 60_000) {
  const [now, setNow] = useState<number>(0);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}
