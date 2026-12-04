import { availabilityStatuses } from "./types";
import type { AvailabilityStatus } from "./types";

/** Status values accepted by the admin publish endpoint and the admin console. */
export const availabilityStatusValues = availabilityStatuses;

export function isAvailabilityStatus(value: unknown): value is AvailabilityStatus {
  return (
    typeof value === "string" &&
    (availabilityStatuses as readonly string[]).includes(value)
  );
}
