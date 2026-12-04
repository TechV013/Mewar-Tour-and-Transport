import { hasDatabase } from "@/lib/env";
import { FileAvailabilityStore } from "./file-store";
import type { AvailabilityStore } from "./types";

let store: AvailabilityStore | undefined;

/**
 * Uses Neon/Postgres when DATABASE_URL is configured, otherwise a local JSON
 * file. The Prisma module is loaded lazily so builds and local runs work
 * without a database connection.
 */
export async function getAvailabilityStore(): Promise<AvailabilityStore> {
  if (store) return store;

  if (hasDatabase()) {
    const { PrismaAvailabilityStore } = await import("./prisma-store");
    store = new PrismaAvailabilityStore();
  } else {
    store = new FileAvailabilityStore();
  }

  return store;
}
