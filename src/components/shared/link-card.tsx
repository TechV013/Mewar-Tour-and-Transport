import { ArrowRight } from "lucide-react";
import { AppButton } from "@/components/shared/app-button";
import { MediaFrame } from "@/components/shared/media-frame";
import {
  Tile,
  TileBody,
  TileFooter,
  TileText,
  TileTitle,
} from "@/components/shared/tile";

export function LinkCard({
  href,
  icon,
  title,
  description,
  ctaLabel,
  imageAlt,
  imageSrc,
}: {
  href: string;
  icon: string;
  title: string;
  description: string;
  ctaLabel: string;
  imageAlt: string;
  imageSrc?: string;
}) {
  return (
    <Tile interactive={false}>
      <MediaFrame
        src={imageSrc}
        icon={icon}
        alt={imageAlt}
        aspect="aspect-[16/10]"
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
      />
      <TileBody>
        <TileTitle className="text-xl">{title}</TileTitle>
        <TileText className="mt-3 flex-1">{description}</TileText>
        <TileFooter>
          <AppButton
            href={href}
            variant="ghost"
            size="sm"
            className="self-start px-0 text-gold-ink hover:text-navy"
          >
            {ctaLabel}
            <ArrowRight
              className="size-4 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </AppButton>
        </TileFooter>
      </TileBody>
    </Tile>
  );
}
