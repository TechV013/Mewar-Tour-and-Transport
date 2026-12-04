"use client";

import { useLocale, useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { useResourceAvailability } from "./availability-provider";

const toneByStatus = {
  AVAILABLE: "border-emerald-700/25 bg-emerald-700/10 text-emerald-900",
  LIMITED: "border-amber-700/25 bg-amber-700/10 text-amber-900",
  UNAVAILABLE: "border-navy/20 bg-navy/5 text-navy/70",
} as const;

const dotByStatus = {
  AVAILABLE: "bg-emerald-600",
  LIMITED: "bg-amber-600",
  UNAVAILABLE: "bg-navy/40",
} as const;

/**
 * Live availability badge.
 *
 * Nothing is rendered until the operations team publishes a status for the
 * resource. `ON_REQUEST` is deliberately silent: the site keeps its existing
 * "confirmed on enquiry" wording rather than making an availability claim it
 * cannot support.
 */
export function AvailabilityBadge({
  resourceKey,
  className,
}: {
  resourceKey: string;
  className?: string;
}) {
  const t = useTranslations("availability");
  const locale = useLocale();
  const record = useResourceAvailability(resourceKey);

  if (!record || record.status === "ON_REQUEST") return null;

  const label = t(`status.${record.status}`);
  const note = locale === "hi" ? record.noteHi : record.noteEn;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.1em]",
        toneByStatus[record.status],
        className,
      )}
      title={note ? `${label} — ${note}` : label}
    >
      <span
        className={cn("size-1.5 rounded-full", dotByStatus[record.status])}
        aria-hidden="true"
      />
      {label}
    </span>
  );
}
