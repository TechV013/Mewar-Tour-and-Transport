import { NextResponse } from "next/server";
import { getAvailabilitySnapshot } from "@/lib/availability/cache";
import { logServerError } from "@/lib/observability/log";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Current availability for every tracked fleet category and service.
 *
 * The response is deliberately short-lived cached: an operations publish must
 * reach visitors quickly, but the value changes at most a few times a day.
 */
export async function GET() {
  try {
    const snapshot = await getAvailabilitySnapshot();
    return NextResponse.json(snapshot, {
      headers: {
        "cache-control": "public, max-age=0, s-maxage=2, stale-while-revalidate=30",
      },
    });
  } catch (error) {
    logServerError("availability.snapshot", error, { route: "/api/availability" });
    return NextResponse.json(
      { error: { code: "UNAVAILABLE", message: "Availability is temporarily unavailable." } },
      { status: 503 },
    );
  }
}
