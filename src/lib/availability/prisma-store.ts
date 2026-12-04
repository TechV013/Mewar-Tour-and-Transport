import {
  PrismaClient,
  type AvailabilityKind as PrismaAvailabilityKind,
  type AvailabilityStatus as PrismaAvailabilityStatus,
} from "@prisma/client";
import { availabilityCatalogue } from "./catalogue";
import type {
  AvailabilityEventRecord,
  AvailabilityRecord,
  AvailabilitySnapshot,
  AvailabilityStore,
  SetAvailabilityInput,
} from "./types";

let client: PrismaClient | undefined;

function getClient() {
  if (!client) client = new PrismaClient();
  return client;
}

const statusMap: Record<
  PrismaAvailabilityStatus,
  AvailabilityRecord["status"]
> = {
  ON_REQUEST: "ON_REQUEST",
  AVAILABLE: "AVAILABLE",
  LIMITED: "LIMITED",
  UNAVAILABLE: "UNAVAILABLE",
};

const kindMap: Record<PrismaAvailabilityKind, AvailabilityRecord["kind"]> = {
  FLEET: "FLEET",
  SERVICE: "SERVICE",
};

function mapRow(row: {
  key: string;
  kind: PrismaAvailabilityKind;
  status: PrismaAvailabilityStatus;
  noteEn: string | null;
  noteHi: string | null;
  updatedBy: string | null;
  updatedAt: Date;
}): AvailabilityRecord {
  return {
    key: row.key,
    kind: kindMap[row.kind],
    status: statusMap[row.status],
    noteEn: row.noteEn,
    noteHi: row.noteHi,
    updatedBy: row.updatedBy,
    updatedAt: row.updatedAt.toISOString(),
  };
}

/**
 * Neon-backed availability store. The revision counter lives in a singleton
 * row so the live stream can detect changes with a single indexed read.
 */
export class PrismaAvailabilityStore implements AvailabilityStore {
  async ping(): Promise<void> {
    await getClient().$queryRaw`SELECT 1`;
  }

  /**
   * Seeds catalogue entries that have no row yet so the operations team can
   * publish a status for every resource without a manual migration step.
   *
   * The existing rows are read once and reused by the caller, so a normal
   * snapshot costs two queries rather than one upsert per catalogue entry.
   */
  private async readRows(): Promise<AvailabilityRecord[]> {
    const db = getClient();
    let rows = await db.availabilityResource.findMany({ orderBy: { key: "asc" } });

    const present = new Set(rows.map((row) => row.key));
    const missing = availabilityCatalogue.filter(
      (resource) => !present.has(resource.key),
    );

    if (missing.length > 0) {
      for (const resource of missing) {
        await db.availabilityResource.upsert({
          where: { key: resource.key },
          create: {
            key: resource.key,
            kind: resource.kind,
            label: resource.label,
          },
          update: { kind: resource.kind, label: resource.label },
        });
      }
      rows = await db.availabilityResource.findMany({ orderBy: { key: "asc" } });
    }

    return rows.map(mapRow);
  }

  async snapshot(): Promise<AvailabilitySnapshot> {
    const db = getClient();
    const [resources, state] = await Promise.all([
      this.readRows(),
      db.availabilityState.findUnique({ where: { id: "global" } }),
    ]);

    if (!state) {
      await db.availabilityState.upsert({
        where: { id: "global" },
        create: { id: "global" },
        update: {},
      });
    }

    return {
      revision: (state?.revision ?? 0).toString(),
      resources,
    };
  }

  async set(input: SetAvailabilityInput): Promise<AvailabilityRecord> {
    const db = getClient();
    const row = await db.$transaction(async (tx) => {
      const existing = await tx.availabilityResource.findUnique({
        where: { key: input.key },
      });

      const saved = await tx.availabilityResource.upsert({
        where: { key: input.key },
        create: {
          key: input.key,
          kind: input.kind,
          label: input.key,
          status: input.status,
          noteEn: input.noteEn ?? null,
          noteHi: input.noteHi ?? null,
          updatedBy: input.updatedBy ?? null,
        },
        update: {
          kind: input.kind,
          status: input.status,
          noteEn: input.noteEn ?? null,
          noteHi: input.noteHi ?? null,
          updatedBy: input.updatedBy ?? null,
        },
      });

      // Only bump the revision when something actually changed, so idle
      // publishes do not wake every connected client.
      const changed =
        !existing ||
        existing.status !== saved.status ||
        (existing.noteEn ?? null) !== (saved.noteEn ?? null) ||
        (existing.noteHi ?? null) !== (saved.noteHi ?? null);

      if (changed) {
        await tx.availabilityState.upsert({
          where: { id: "global" },
          create: { id: "global", revision: 1 },
          update: { revision: { increment: 1 } },
        });
      }

      await tx.availabilityEvent.create({
        data: {
          key: input.key,
          kind: input.kind,
          fromStatus: existing?.status ?? null,
          toStatus: input.status,
          noteEn: input.noteEn ?? null,
          noteHi: input.noteHi ?? null,
          actor: input.updatedBy ?? "admin",
        },
      });

      return saved;
    });

    return mapRow(row);
  }

  async history(limit = 25): Promise<AvailabilityEventRecord[]> {
    const rows = await getClient().availabilityEvent.findMany({
      orderBy: { createdAt: "desc" },
      take: Math.min(Math.max(limit, 1), 100),
    });

    return rows.map((row) => ({
      id: row.id,
      key: row.key,
      kind: kindMap[row.kind],
      fromStatus: row.fromStatus ? statusMap[row.fromStatus] : null,
      toStatus: statusMap[row.toStatus],
      updatedBy: row.actor,
      createdAt: row.createdAt.toISOString(),
    }));
  }
}
