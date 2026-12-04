import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { getAvailabilityDataFile } from "@/lib/env";
import { availabilityCatalogue } from "./catalogue";
import type {
  AvailabilityEventRecord,
  AvailabilityRecord,
  AvailabilitySnapshot,
  AvailabilityStore,
  SetAvailabilityInput,
} from "./types";

type FileShape = {
  revision: number;
  resources: AvailabilityRecord[];
  events: AvailabilityEventRecord[];
};

/**
 * Zero-config fallback used when DATABASE_URL is not set, mirroring the
 * enquiry store. Serverless filesystems are ephemeral, so this is a local
 * development aid only.
 */
export class FileAvailabilityStore implements AvailabilityStore {
  private queue: Promise<unknown> = Promise.resolve();

  private get filePath() {
    return (
      getAvailabilityDataFile() ||
      path.join(process.cwd(), ".data", "availability.json")
    );
  }

  private serialize<T>(task: () => Promise<T>): Promise<T> {
    const result = this.queue.then(task, task);
    this.queue = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  }

  private async readAll(): Promise<FileShape> {
    try {
      const raw = await readFile(this.filePath, "utf8");
      const parsed: unknown = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && "resources" in parsed) {
        const shape = parsed as FileShape;
        return { ...shape, events: shape.events ?? [] };
      }
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }

    const resources: AvailabilityRecord[] = availabilityCatalogue.map(
      (resource) => ({
        key: resource.key,
        kind: resource.kind,
        status: "ON_REQUEST" as const,
        noteEn: null,
        noteHi: null,
        updatedBy: null,
        updatedAt: new Date().toISOString(),
      }),
    );

    return { revision: 0, resources, events: [] };
  }

  private async writeAll(state: FileShape) {
    await mkdir(path.dirname(this.filePath), { recursive: true });
    await writeFile(this.filePath, JSON.stringify(state, null, 2), "utf8");
  }

  async ping(): Promise<void> {
    await this.readAll();
  }

  async snapshot(): Promise<AvailabilitySnapshot> {
    return this.serialize(async () => {
      const state = await this.readAll();
      return {
        revision: state.revision.toString(),
        resources: state.resources,
      };
    });
  }

  async set(input: SetAvailabilityInput): Promise<AvailabilityRecord> {
    return this.serialize(async () => {
      const state = await this.readAll();
      const index = state.resources.findIndex((item) => item.key === input.key);
      const now = new Date().toISOString();
      const previous = index >= 0 ? state.resources[index] : null;

      const record: AvailabilityRecord = {
        key: input.key,
        kind: input.kind,
        status: input.status,
        noteEn: input.noteEn ?? null,
        noteHi: input.noteHi ?? null,
        updatedBy: input.updatedBy ?? null,
        updatedAt: now,
      };

      if (index >= 0) {
        state.resources[index] = record;
      } else {
        state.resources.push(record);
      }

      // Match the database store: the revision only moves when the published
      // value actually changed.
      const changed =
        !previous ||
        previous.status !== record.status ||
        (previous.noteEn ?? null) !== (record.noteEn ?? null) ||
        (previous.noteHi ?? null) !== (record.noteHi ?? null);

      if (changed) state.revision += 1;

      state.events.unshift({
        id: `${record.key}-${state.revision}-${Date.now()}`,
        key: record.key,
        kind: record.kind,
        fromStatus: previous?.status ?? null,
        toStatus: record.status,
        updatedBy: record.updatedBy,
        createdAt: now,
      });
      state.events = state.events.slice(0, 100);

      await this.writeAll(state);
      return record;
    });
  }

  async history(limit = 25): Promise<AvailabilityEventRecord[]> {
    return this.serialize(async () => {
      const state = await this.readAll();
      return state.events.slice(0, Math.min(Math.max(limit, 1), 100));
    });
  }
}
