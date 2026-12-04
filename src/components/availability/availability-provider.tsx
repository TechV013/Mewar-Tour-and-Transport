"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { AvailabilityRecord, AvailabilitySnapshot } from "@/lib/availability/types";

type AvailabilityContextValue = {
  records: Record<string, AvailabilityRecord>;
  revision: string;
  connected: boolean;
};

const AvailabilityContext = createContext<AvailabilityContextValue>({
  records: {},
  revision: "0",
  connected: false,
});

const RECONNECT_DELAY_MS = 3000;
const POLL_INTERVAL_MS = 15000;

function isSnapshot(value: unknown): value is AvailabilitySnapshot {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<AvailabilitySnapshot>;
  return typeof candidate.revision === "string" && Array.isArray(candidate.resources);
}

/**
 * Subscribes to the availability stream and shares the latest snapshot with
 * every consumer on the page. A single EventSource per tab is enough, so the
 * provider sits high in the tree.
 *
 * If the event stream cannot be established (a proxy that buffers responses,
 * an over-quota function, or a browser with EventSource disabled), the
 * provider falls back to polling the JSON endpoint so visitors still see
 * updates published during the session.
 */
export function AvailabilityProvider({ children }: { children: ReactNode }) {
  const [snapshot, setSnapshot] = useState<AvailabilitySnapshot>({
    revision: "0",
    resources: [],
  });
  const [connected, setConnected] = useState(false);

  const applySnapshot = useCallback((next: AvailabilitySnapshot) => {
    setSnapshot(next);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    let source: EventSource | undefined;
    let closed = false;
    let pollTimer: ReturnType<typeof setInterval> | undefined;
    let reconnectTimer: ReturnType<typeof setTimeout> | undefined;

    const stopPolling = () => {
      if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = undefined;
      }
    };

    const poll = async () => {
      try {
        const response = await fetch("/api/availability", {
          headers: { accept: "application/json" },
          cache: "no-store",
        });
        if (!response.ok) return;
        const parsed: unknown = await response.json();
        if (isSnapshot(parsed)) applySnapshot(parsed);
      } catch {
        // A failed poll is not surfaced: the next one may succeed.
      }
    };

    const startPolling = () => {
      if (closed || pollTimer) return;
      void poll();
      pollTimer = setInterval(() => void poll(), POLL_INTERVAL_MS);
    };

    const stopStream = () => {
      source?.close();
      source = undefined;
    };

    const connect = () => {
      if (closed) return;

      if (typeof EventSource === "undefined") {
        startPolling();
        return;
      }

      source = new EventSource("/api/availability/stream");

      source.addEventListener("availability", (event) => {
        try {
          const parsed: unknown = JSON.parse((event as MessageEvent<string>).data);
          if (isSnapshot(parsed)) {
            applySnapshot(parsed);
            setConnected(true);
            stopPolling();
          }
        } catch {
          // Ignore malformed frames and keep the stream open.
        }
      });

      source.onopen = () => {
        setConnected(true);
        stopPolling();
      };

      source.onerror = () => {
        setConnected(false);
        stopStream();
        if (closed) return;
        // Poll while the stream is unavailable so the page stays accurate.
        startPolling();
        reconnectTimer = setTimeout(connect, RECONNECT_DELAY_MS);
      };
    };

    // Seed the page from the snapshot endpoint immediately. This keeps the
    // first paint correct even before the stream frame arrives.
    void poll();
    connect();

    return () => {
      closed = true;
      stopPolling();
      if (reconnectTimer) clearTimeout(reconnectTimer);
      stopStream();
    };
  }, [applySnapshot]);

  const value = useMemo<AvailabilityContextValue>(() => {
    const records: Record<string, AvailabilityRecord> = {};
    for (const record of snapshot.resources) {
      records[record.key] = record;
    }
    return { records, revision: snapshot.revision, connected };
  }, [snapshot, connected]);

  return (
    <AvailabilityContext.Provider value={value}>
      {children}
    </AvailabilityContext.Provider>
  );
}

export function useAvailability(): AvailabilityContextValue {
  return useContext(AvailabilityContext);
}

export function useResourceAvailability(key: string): AvailabilityRecord | null {
  const { records } = useAvailability();
  return records[key] ?? null;
}
