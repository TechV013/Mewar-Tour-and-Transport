"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const statusOptions = [
  { value: "ON_REQUEST", label: "On request" },
  { value: "AVAILABLE", label: "Available" },
  { value: "LIMITED", label: "Limited" },
  { value: "UNAVAILABLE", label: "Unavailable" },
] as const;

type Status = (typeof statusOptions)[number]["value"];

type Resource = {
  key: string;
  kind: "FLEET" | "SERVICE";
  label: string;
  status: Status;
  noteEn: string | null;
  noteHi: string | null;
  updatedAt: string;
};

function formatTimestamp(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

export function AvailabilityEditor({ resources }: { resources: Resource[] }) {
  const router = useRouter();
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const [failedKey, setFailedKey] = useState<string | null>(null);

  async function update(key: string, status: Status, noteEn: string, noteHi: string) {
    setPendingKey(key);
    setFailedKey(null);
    try {
      const response = await fetch("/api/admin/availability", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, status, noteEn, noteHi }),
      });
      if (!response.ok) {
        setFailedKey(key);
        return;
      }
      router.refresh();
    } catch {
      setFailedKey(key);
    } finally {
      setPendingKey(null);
    }
  }

  return (
    <div className="space-y-4">
      {resources.map((resource) => (
        <ResourceRow
          key={resource.key}
          resource={resource}
          pending={pendingKey === resource.key}
          failed={failedKey === resource.key}
          onSave={update}
        />
      ))}
    </div>
  );
}

function ResourceRow({
  resource,
  pending,
  failed,
  onSave,
}: {
  resource: Resource;
  pending: boolean;
  failed: boolean;
  onSave: (key: string, status: Status, noteEn: string, noteHi: string) => void;
}) {
  const [status, setStatus] = useState<Status>(resource.status);
  const [noteEn, setNoteEn] = useState(resource.noteEn ?? "");
  const [noteHi, setNoteHi] = useState(resource.noteHi ?? "");

  const selectId = `availability-status-${resource.key.replace(/\./g, "-")}`;
  const noteEnId = `availability-note-en-${resource.key.replace(/\./g, "-")}`;
  const noteHiId = `availability-note-hi-${resource.key.replace(/\./g, "-")}`;

  return (
    <div
      className={cn(
        "rounded-xl border bg-white p-5 transition-colors",
        failed ? "border-destructive/40" : "border-navy/10",
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-heading text-base font-semibold text-navy">
              {resource.label}
            </h2>
            <span className="rounded-full bg-ivory px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-navy/60">
              {resource.kind === "FLEET" ? "Fleet" : "Service"}
            </span>
          </div>
          <p className="mt-1 font-mono text-xs text-navy/50">{resource.key}</p>
        </div>
        <p className="text-xs text-navy/50">
          Last updated {formatTimestamp(resource.updatedAt)}
        </p>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,220px)_minmax(0,1fr)]">
        <div>
          <label
            htmlFor={selectId}
            className="block text-xs font-semibold text-navy/80"
          >
            Status
          </label>
          <select
            id={selectId}
            value={status}
            onChange={(event) => setStatus(event.target.value as Status)}
            className="mt-1.5 h-11 w-full rounded-md border border-navy/20 bg-white px-3 text-sm text-navy outline-none focus-visible:border-gold focus-visible:ring-4 focus-visible:ring-gold/15"
          >
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor={noteEnId}
              className="block text-xs font-semibold text-navy/80"
            >
              Note (English)
            </label>
            <input
              id={noteEnId}
              value={noteEn}
              maxLength={300}
              placeholder="Optional — shown beside the badge"
              onChange={(event) => setNoteEn(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-md border border-navy/20 bg-white px-3 text-sm text-navy outline-none placeholder:text-navy/45 focus-visible:border-gold focus-visible:ring-4 focus-visible:ring-gold/15"
            />
          </div>
          <div>
            <label
              htmlFor={noteHiId}
              className="block text-xs font-semibold text-navy/80"
            >
              Note (Hindi)
            </label>
            <input
              id={noteHiId}
              value={noteHi}
              maxLength={300}
              placeholder="वैकल्पिक — बैज के साथ दिखेगा"
              onChange={(event) => setNoteHi(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-md border border-navy/20 bg-white px-3 text-sm text-navy outline-none placeholder:text-navy/45 focus-visible:border-gold focus-visible:ring-4 focus-visible:ring-gold/15"
            />
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => onSave(resource.key, status, noteEn, noteHi)}
          disabled={pending}
          className="inline-flex h-10 items-center gap-2 rounded-md bg-navy px-4 text-sm font-semibold text-white transition-colors hover:bg-navy-soft disabled:opacity-60"
        >
          {pending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : null}
          Publish
        </button>
        {failed ? (
          <p className="text-sm text-destructive" role="alert">
            The update could not be saved. Please try again.
          </p>
        ) : null}
      </div>
    </div>
  );
}
