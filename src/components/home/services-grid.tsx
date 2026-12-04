import { useTranslations } from "next-intl";
import { ArrowUpRight } from "lucide-react";
import { AvailabilityBadge } from "@/components/availability/availability-badge";
import { MediaFrame } from "@/components/shared/media-frame";
import { SectionHeading } from "@/components/shared/section-heading";
import {
  Tile,
  TileBody,
  TileFooter,
  TileText,
  TileTitle,
} from "@/components/shared/tile";
import { serviceItems } from "@/lib/constants";

export function ServicesGrid() {
  const t = useTranslations();

  return (
    <section className="section-pad bg-white">
      <div className="container-site">
        <SectionHeading
          eyebrow={t("services.eyebrow")}
          title={t("services.title")}
          subtitle={t("services.subtitle")}
        />

        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {serviceItems.map((item) => (
            <Tile
              key={item.href}
              href={item.href}
              interactive
              className="sm:flex-row"
            >
              <MediaFrame
                src={item.image || undefined}
                icon={item.icon}
                alt={t(item.titleKey)}
                aspect="aspect-[16/10] sm:aspect-auto sm:w-[38%] sm:self-stretch"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              />
              <TileBody className="p-6 sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <TileTitle>{t(item.titleKey)}</TileTitle>
                  <AvailabilityBadge resourceKey={item.availabilityKey} />
                </div>
                <TileText className="mt-3 flex-1">{t(item.descriptionKey)}</TileText>
                <TileFooter className="pt-6">
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy group-hover:text-[#9a7838]">
                    {t(item.ctaKey)}
                    <ArrowUpRight
                      className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </TileFooter>
              </TileBody>
            </Tile>
          ))}
        </div>
      </div>
    </section>
  );
}
