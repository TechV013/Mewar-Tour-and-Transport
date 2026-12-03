import { useTranslations } from "next-intl";
import {
  ClipboardCheck,
  CarFront,
  Globe2,
  Headset,
  type LucideIcon,
} from "lucide-react";
import { SectionHeading } from "@/components/shared/section-heading";
import { Tile, TileBody, TileIcon, TileText, TileTitle } from "@/components/shared/tile";

const items: { key: string; Icon: LucideIcon }[] = [
  { key: "trust.items.fleet", Icon: CarFront },
  { key: "trust.items.nationwide", Icon: Globe2 },
  { key: "trust.items.assistance", Icon: Headset },
  { key: "trust.items.managed", Icon: ClipboardCheck },
];

export function TrustHighlights() {
  const t = useTranslations();

  return (
    <section className="section-pad bg-ivory">
      <div className="container-site">
        <SectionHeading
          eyebrow={t("trust.eyebrow")}
          title={t("trust.title")}
        />

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map(({ key, Icon }) => (
            <Tile key={key} compact interactive={false}>
              <TileBody className="p-6">
                <TileIcon icon={Icon} />
                <TileTitle className="mt-5 text-base">
                  {t(`${key}.title`)}
                </TileTitle>
                <TileText className="mt-2 text-sm">
                  {t(`${key}.description`)}
                </TileText>
              </TileBody>
            </Tile>
          ))}
        </div>
      </div>
    </section>
  );
}
