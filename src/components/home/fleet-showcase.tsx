import { useTranslations } from "next-intl";
import { ArrowRight, Luggage, Users } from "lucide-react";
import { AvailabilityBadge } from "@/components/availability/availability-badge";
import { AppButton } from "@/components/shared/app-button";
import { MediaFrame } from "@/components/shared/media-frame";
import { SectionHeading } from "@/components/shared/section-heading";
import {
  Tile,
  TileBody,
  TileFooter,
  TileText,
  TileTitle,
} from "@/components/shared/tile";
import { fleetCategories } from "@/lib/constants";

export function FleetShowcase() {
  const t = useTranslations();

  return (
    <section className="section-pad bg-ivory">
      <div className="container-site">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow={t("fleet.eyebrow")}
            title={t("fleet.title")}
            subtitle={t("fleet.subtitle")}
          />
          <AppButton href="/our-fleet" variant="outline" size="sm" className="shrink-0">
            {t("fleet.viewAll")}
          </AppButton>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {fleetCategories.map((vehicle) => (
            <Tile key={vehicle.key} href="/our-fleet" interactive>
              <MediaFrame
                src={vehicle.image || undefined}
                icon={vehicle.icon}
                alt={t(vehicle.key)}
                aspect="aspect-[16/10]"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              />
              <TileBody className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <TileTitle>{t(vehicle.key)}</TileTitle>
                  <AvailabilityBadge resourceKey={vehicle.availabilityKey} />
                </div>
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-navy/65">
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="size-3.5 text-gold" aria-hidden="true" />
                    {t("fleet.seats")}: {vehicle.seats}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Luggage className="size-3.5 text-gold" aria-hidden="true" />
                    {t("fleet.luggage")}: {vehicle.luggage}
                  </span>
                  <span>{t("fleet.ac")}</span>
                </div>
                <TileText className="mt-3 text-xs text-navy/70">
                  {t("fleet.specs")}
                </TileText>
                <TileFooter className="pt-5">
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy group-hover:text-[#9a7838]">
                    {t("common.viewDetails")}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </span>
                </TileFooter>
              </TileBody>
            </Tile>
          ))}
        </div>
        <p className="mt-6 text-xs text-navy/70">{t("common.sampleData")}</p>
      </div>
    </section>
  );
}
