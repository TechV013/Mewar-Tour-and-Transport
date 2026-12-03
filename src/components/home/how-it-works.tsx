import { useTranslations } from "next-intl";
import {
  ClipboardList,
  MessageSquareText,
  BadgeCheck,
  CarFront,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { SectionHeading } from "@/components/shared/section-heading";
import { Tile, TileBody, TileTitle } from "@/components/shared/tile";
import { processSteps } from "@/lib/constants";

const icons: LucideIcon[] = [
  ClipboardList,
  MessageSquareText,
  BadgeCheck,
  CarFront,
];

export function HowItWorks() {
  const t = useTranslations();

  return (
    <section className="section-pad bg-white">
      <div className="container-site">
        <SectionHeading
          eyebrow={t("process.eyebrow")}
          title={t("process.title")}
          align="center"
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {processSteps.map((step, index) => {
            const Icon = icons[index];
            return (
              <Tile key={step} compact tone="ivory">
                <TileBody className="items-center p-6 text-center">
                  <div className="relative flex size-12 items-center justify-center rounded-full border border-gold/40 bg-white text-navy">
                    <Icon className="size-5" strokeWidth={1.6} aria-hidden="true" />
                    <span className="absolute -right-1 -top-1 flex size-6 items-center justify-center rounded-full bg-navy text-[11px] font-bold text-white">
                      {index + 1}
                    </span>
                  </div>
                  <TileTitle className="mt-5 text-base">{t(step)}</TileTitle>
                </TileBody>
              </Tile>
            );
          })}
        </div>
        <p className="mt-8 text-center text-xs text-navy/70">
          {t("process.note")}
        </p>
      </div>
    </section>
  );
}
