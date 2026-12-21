"use client";

import { useEffect, useState } from "react";

export function useMusicRefresh<T>(url: string, interval: number, enabled: boolean, isFresh: (value: T) => boolean) {
  const [value, setValue] = useState<T | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let stopped = false;
    let inFlight: AbortController | null = null;
    let lastCheck = 0;
    async function refresh() {
      if (document.visibilityState !== "visible" || inFlight || Date.now() - lastCheck < interval) return;
      const request = new AbortController();
      inFlight = request;
      lastCheck = Date.now();
      const timer = window.setTimeout(() => request.abort(), 20000);
      try {
        const response = await fetch(url, { signal: request.signal });
        if (!response.ok) return;
        const next: T = await response.json();
        if (!stopped && isFresh(next)) setValue(next);
      } catch {
        // Keep the last successful dataset on temporary network errors.
      } finally {
        window.clearTimeout(timer);
        inFlight = null;
      }
    }
    void refresh();
    const timer = window.setInterval(refresh, interval);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      stopped = true;
      inFlight?.abort();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [url, interval, enabled, isFresh]);

  return value;
}
