import { useTranslations } from "next-intl";
import {
  BriefcaseBusiness,
  BusFront,
  Landmark,
  Mountain,
  Plane,
  Sparkles,
  Users,
  type LucideIcon,
} from "lucide-react";
import { SectionHeading } from "@/components/shared/section-heading";
import { Tile, TileBody, TileIcon, TileTitle } from "@/components/shared/tile";
import { requirements } from "@/lib/constants";

const iconMap: Record<string, LucideIcon> = {
  users: Users,
  temple: Landmark,
  plane: Plane,
  briefcase: BriefcaseBusiness,
  sparkles: Sparkles,
  mountain: Mountain,
};

export function TravelRequirements() {
  const t = useTranslations();

  return (
    <section className="section-pad bg-white">
      <div className="container-site">
        <SectionHeading
          eyebrow={t("requirements.eyebrow")}
          title={t("requirements.title")}
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {requirements.map((item) => {
            const Icon = iconMap[item.icon] ?? BusFront;
            return (
              <Tile key={item.key} compact>
                <TileBody className="flex-row items-center gap-4 p-5">
                  <TileIcon icon={Icon} size="sm" className="bg-white" />
                  <TileTitle className="text-base">{t(item.key)}</TileTitle>
                </TileBody>
              </Tile>
            );
          })}
        </div>
      </div>
    </section>
  );
}
