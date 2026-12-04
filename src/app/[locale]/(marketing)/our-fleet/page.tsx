import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { Luggage, Users } from "lucide-react";
import { AvailabilityBadge } from "@/components/availability/availability-badge";
import { AppButton } from "@/components/shared/app-button";
import { MediaFrame } from "@/components/shared/media-frame";
import { PageHero } from "@/components/shared/page-hero";
import { SectionHeading } from "@/components/shared/section-heading";
import { Tile, TileBody, TileText, TileTitle } from "@/components/shared/tile";
import type { Locale } from "@/i18n/routing";
import { fleetCategories, fleetGalleryImages } from "@/lib/constants";
import { createPageMetadata } from "@/lib/page-metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return createPageMetadata({
    locale: locale as Locale,
    path: "/our-fleet",
    titleKey: "pages.fleet.title",
    descriptionKey: "pages.fleet.description",
  });
}

export default async function FleetPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <FleetContent />;
}

function FleetContent() {
  const t = useTranslations();

  return (
    <>
      <PageHero
        eyebrow={t("nav.ourFleet")}
        title={t("pages.fleet.title")}
        subtitle={t("pages.fleet.description")}
        primary={{ label: t("hero.primaryCta"), href: "/#booking" }}
        icon="suv"
        imageAlt={t("pages.fleet.title")}
        imageSrc="/images/fleet-mini-bus-2.jpeg"
      />

      <section className="section-pad bg-white">
        <div className="container-site">
          <SectionHeading
            eyebrow={t("fleet.eyebrow")}
            title={t("pages.fleet.introTitle")}
            subtitle={t("pages.fleet.introBody")}
          />

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {fleetCategories.map((item) => (
              <Tile key={item.key}>
                <MediaFrame
                  src={item.image || undefined}
                  icon={item.icon}
                  alt={t(item.key)}
                  aspect="aspect-[16/10]"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                />
                <TileBody className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <TileTitle>{t(item.key)}</TileTitle>
                    <AvailabilityBadge resourceKey={item.availabilityKey} />
                  </div>
                  <TileText className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-navy/70">
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="size-3.5 text-gold" aria-hidden="true" />
                      {t("fleet.seats")}: {item.seats}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Luggage className="size-3.5 text-gold" aria-hidden="true" />
                      {t("fleet.luggage")}: {item.luggage}
                    </span>
                  </TileText>
                </TileBody>
              </Tile>
            ))}
          </div>

          <p className="mt-6 text-xs text-navy/70">{t("common.sampleData")}</p>

          <div className="mt-8 rounded-lg border border-gold/30 bg-gold/5 p-5">
            <p className="text-sm leading-relaxed text-navy/70">
              <span className="font-semibold text-navy">
                {t("pages.fleet.noteTitle")}:{" "}
              </span>
              {t("pages.fleet.note")}
            </p>
          </div>

          <div className="mt-8">
            <AppButton href="/#booking" variant="primary" size="lg">
              {t("fleet.viewAll")}
            </AppButton>
          </div>
        </div>
      </section>

      <section className="section-pad bg-ivory">
        <div className="container-site">
          <SectionHeading
            eyebrow={t("fleet.galleryEyebrow")}
            title={t("fleet.galleryTitle")}
            subtitle={t("fleet.galleryBody")}
          />

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {fleetGalleryImages.map((image) => (
              <Tile key={image}>
                <MediaFrame
                  src={image}
                  alt={t("fleet.galleryAlt")}
                  aspect="aspect-[4/3]"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
                />
              </Tile>
            ))}
          </div>

          <p className="mt-6 text-xs text-navy/70">{t("common.sampleData")}</p>
        </div>
      </section>
    </>
  );
}
