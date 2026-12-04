import { NextResponse } from "next/server";
import { z } from "zod";
import { invalidateAvailabilityCache } from "@/lib/availability/cache";
import { getAvailabilityResource } from "@/lib/availability/catalogue";
import { availabilityStatusValues } from "@/lib/availability/status";
import { getAvailabilityStore } from "@/lib/availability/store";
import { hasAdminSession } from "@/lib/admin/auth";
import { logServerError } from "@/lib/observability/log";
import { checkRateLimit, clientIp } from "@/lib/security/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const updateSchema = z.object({
  key: z.string().trim().min(1).max(80),
  status: z.enum(availabilityStatusValues),
  noteEn: z.string().trim().max(300).optional(),
  noteHi: z.string().trim().max(300).optional(),
});

/**
 * Publishes a new availability status for one resource. Requires an admin
 * session. The response returns the updated record so the caller can confirm
 * exactly what was stored.
 */
export async function PATCH(request: Request) {
  if (!(await hasAdminSession())) {
    return NextResponse.json(
      { error: { code: "UNAUTHORIZED", message: "Admin sign-in required." } },
      { status: 401 },
    );
  }

  if (!checkRateLimit(`availability:${clientIp(request)}`, 120, 60_000)) {
    return NextResponse.json(
      { error: { code: "RATE_LIMITED", message: "Too many updates. Please slow down." } },
      { status: 429 },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { error: { code: "INVALID_JSON", message: "Invalid JSON body." } },
      { status: 400 },
    );
  }

  const parsed = updateSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid availability update.",
          details: parsed.error.flatten(),
        },
      },
      { status: 422 },
    );
  }

  const resource = getAvailabilityResource(parsed.data.key);
  if (!resource) {
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: "Unknown availability resource." } },
      { status: 404 },
    );
  }

  const noteEn = parsed.data.noteEn?.trim() ? parsed.data.noteEn.trim() : null;
  const noteHi = parsed.data.noteHi?.trim() ? parsed.data.noteHi.trim() : null;

  try {
    const store = await getAvailabilityStore();
    const record = await store.set({
      key: resource.key,
      kind: resource.kind,
      status: parsed.data.status,
      noteEn,
      noteHi,
      updatedBy: "admin",
    });

    invalidateAvailabilityCache();

    return NextResponse.json({ resource: record });
  } catch (error) {
    logServerError("availability.update", error, { status: parsed.data.status });
    return NextResponse.json(
      { error: { code: "UNAVAILABLE", message: "Could not save the availability update." } },
      { status: 500 },
    );
  }
}
