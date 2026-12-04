import type { Metadata } from "next";
import { AvailabilityEditor } from "@/components/admin/availability-editor";
import { getAvailabilitySnapshot } from "@/lib/availability/cache";
import { availabilityCatalogue } from "@/lib/availability/catalogue";
import { availabilityStatusValues } from "@/lib/availability/status";
import { getAvailabilityStore } from "@/lib/availability/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Availability",
  robots: { index: false, follow: false },
};

function formatTimestamp(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

export default async function AdminAvailabilityPage() {
  let snapshot: Awaited<ReturnType<typeof getAvailabilitySnapshot>> | null = null;
  let events: Awaited<
    ReturnType<Awaited<ReturnType<typeof getAvailabilityStore>>["history"]>
  > = [];
  let failed = false;

  try {
    const store = await getAvailabilityStore();
    snapshot = await getAvailabilitySnapshot();
    events = await store.history(20);
  } catch {
    failed = true;
  }

  const byKey = new Map(snapshot?.resources.map((item) => [item.key, item]) ?? []);
  const resources = availabilityCatalogue.map((resource) => {
    const stored = byKey.get(resource.key);
    return {
      key: resource.key,
      kind: resource.kind,
      label: resource.label,
      status:
        stored && availabilityStatusValues.includes(stored.status)
          ? stored.status
          : ("ON_REQUEST" as const),
      noteEn: stored?.noteEn ?? null,
      noteHi: stored?.noteHi ?? null,
      updatedAt: stored?.updatedAt ?? new Date().toISOString(),
    };
  });

  return (
    <div>
      <h1 className="font-heading text-3xl font-semibold">
        Fleet & service availability
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-navy/65">
        Publish what visitors see on the site. Changes reach every connected
        browser immediately. Leave a resource on &ldquo;On request&rdquo; until
        its availability has been confirmed &mdash; the public site then shows
        nothing rather than making an unverified claim.
      </p>

      {failed ? (
        <p
          className="mt-6 rounded-md border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
          role="alert"
        >
          Availability could not be loaded. Check that the database is reachable.
        </p>
      ) : (
        <>
          <div className="mt-8">
            <AvailabilityEditor resources={resources} />
          </div>

          <section className="mt-12">
            <h2 className="font-heading text-xl font-semibold">Recent publishes</h2>
            <p className="mt-1 text-sm text-navy/60">
              An audit trail of every status change, newest first.
            </p>

            <div className="mt-4 overflow-x-auto rounded-xl border border-navy/10 bg-white">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="border-b border-navy/10 bg-ivory text-xs uppercase tracking-wide text-navy/60">
                  <tr>
                    <th className="px-4 py-3">Resource</th>
                    <th className="px-4 py-3">Change</th>
                    <th className="px-4 py-3">By</th>
                    <th className="px-4 py-3">When</th>
                  </tr>
                </thead>
                <tbody>
                  {events.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-4 py-10 text-center text-navy/60"
                      >
                        Nothing published yet.
                      </td>
                    </tr>
                  ) : (
                    events.map((event) => (
                      <tr
                        key={event.id}
                        className="border-b border-navy/5 last:border-0"
                      >
                        <td className="px-4 py-3 font-mono text-xs text-navy/70">
                          {event.key}
                        </td>
                        <td className="px-4 py-3">
                          {event.fromStatus ? `${event.fromStatus} → ` : ""}
                          {event.toStatus}
                        </td>
                        <td className="px-4 py-3 text-navy/65">
                          {event.updatedBy ?? "admin"}
                        </td>
                        <td className="px-4 py-3 text-navy/65">
                          {formatTimestamp(event.createdAt)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
