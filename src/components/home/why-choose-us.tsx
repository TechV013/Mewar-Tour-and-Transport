import { useTranslations } from "next-intl";
import { SectionHeading } from "@/components/shared/section-heading";
import { Tile, TileBody, TileText } from "@/components/shared/tile";
import { whyItems } from "@/lib/constants";

export function WhyChooseUs() {
  const t = useTranslations();

  return (
    <section className="section-pad bg-ivory">
      <div className="container-site">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <SectionHeading
            eyebrow={t("why.eyebrow")}
            title={t("why.title")}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {whyItems.map((item, index) => (
              <Tile key={item} compact tone="white">
                <TileBody className="flex-row items-start gap-4 p-5">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-gold-soft font-heading text-[11px] font-bold text-navy">
                    {index + 1}
                  </span>
                  <TileText className="flex-1 text-sm text-navy/80">
                    {t(item)}
                  </TileText>
                </TileBody>
              </Tile>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
