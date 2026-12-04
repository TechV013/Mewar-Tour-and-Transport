export const availabilityStatuses = [
  "ON_REQUEST",
  "AVAILABLE",
  "LIMITED",
  "UNAVAILABLE",
] as const;

export type AvailabilityStatus = (typeof availabilityStatuses)[number];

export const availabilityKinds = ["FLEET", "SERVICE"] as const;

export type AvailabilityKind = (typeof availabilityKinds)[number];

export type AvailabilityRecord = {
  key: string;
  kind: AvailabilityKind;
  status: AvailabilityStatus;
  /** Optional operator note shown alongside the badge, per language. */
  noteEn: string | null;
  noteHi: string | null;
  updatedBy: string | null;
  updatedAt: string;
};

export type AvailabilitySnapshot = {
  /** Change token. Incremented whenever a status is actually published. */
  revision: string;
  resources: AvailabilityRecord[];
};

export type AvailabilityEventRecord = {
  id: string;
  key: string;
  kind: AvailabilityKind;
  fromStatus: AvailabilityStatus | null;
  toStatus: AvailabilityStatus;
  updatedBy: string | null;
  createdAt: string;
};

export type SetAvailabilityInput = {
  key: string;
  kind: AvailabilityKind;
  status: AvailabilityStatus;
  noteEn?: string | null;
  noteHi?: string | null;
  updatedBy?: string | null;
};

export interface AvailabilityStore {
  ping(): Promise<void>;
  /** Full snapshot with every tracked resource present. */
  snapshot(): Promise<AvailabilitySnapshot>;
  /** Sets the status of one resource. */
  set(input: SetAvailabilityInput): Promise<AvailabilityRecord>;
  /** Most recent publishes, newest first. Used by the admin audit trail. */
  history(limit?: number): Promise<AvailabilityEventRecord[]>;
}
