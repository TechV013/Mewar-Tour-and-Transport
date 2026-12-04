import { getAvailabilitySnapshot } from "@/lib/availability/cache";
import { logServerError } from "@/lib/observability/log";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const POLL_INTERVAL_MS = 3000;
const HEARTBEAT_INTERVAL_MS = 15000;

const encoder = new TextEncoder();

function formatEvent(event: string, data: unknown): Uint8Array {
  return encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

/**
 * Live availability stream.
 *
 * Server-Sent Events are used rather than WebSockets because this app runs on
 * Vercel serverless functions, which cannot hold a WebSocket upgrade. The
 * browser's EventSource reconnects automatically, so the stream is designed to
 * end cleanly at the function duration limit and be re-established.
 *
 * The stream polls the revision counter rather than the full snapshot, so a
 * quiet site costs one cheap indexed read per interval per connected client.
 */
export async function GET(request: Request) {
  let closed = false;
  let pollTimer: ReturnType<typeof setInterval> | undefined;
  let heartbeatTimer: ReturnType<typeof setInterval> | undefined;

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (chunk: Uint8Array) => {
        if (closed) return;
        try {
          controller.enqueue(chunk);
        } catch {
          closed = true;
        }
      };

      const cleanup = () => {
        if (closed) return;
        closed = true;
        if (pollTimer) clearInterval(pollTimer);
        if (heartbeatTimer) clearInterval(heartbeatTimer);
        try {
          controller.close();
        } catch {
          // The client may already have closed the stream.
        }
      };

      request.signal.addEventListener("abort", cleanup);

      try {
        const snapshot = await getAvailabilitySnapshot();
        send(formatEvent("availability", snapshot));
        let revision = snapshot.revision;

        pollTimer = setInterval(async () => {
          if (closed) return;
          try {
            const next = await getAvailabilitySnapshot();
            if (next.revision !== revision) {
              revision = next.revision;
              send(formatEvent("availability", next));
            }
          } catch (error) {
            logServerError("availability.stream", error, {
              route: "/api/availability/stream",
            });
          }
        }, POLL_INTERVAL_MS);

        heartbeatTimer = setInterval(() => {
          if (closed) return;
          // A comment frame keeps intermediaries from closing an idle stream.
          send(encoder.encode(": keep-alive\n\n"));
        }, HEARTBEAT_INTERVAL_MS);
      } catch (error) {
        logServerError("availability.stream", error, {
          route: "/api/availability/stream",
        });
        cleanup();
      }
    },
    cancel() {
      closed = true;
      if (pollTimer) clearInterval(pollTimer);
      if (heartbeatTimer) clearInterval(heartbeatTimer);
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-cache, no-transform",
      connection: "keep-alive",
      "x-accel-buffering": "no",
    },
  });
}
