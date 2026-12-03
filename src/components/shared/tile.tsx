import type { ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import type { LucideIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export const tileVariants = cva(
  "group flex h-full flex-col overflow-hidden border transition-[border-color,box-shadow,transform,background-color] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2",
  {
    variants: {
      tone: {
        white: "border-navy/10 bg-white",
        ivory: "border-navy/10 bg-ivory/70",
      },
      interactive: {
        true: "hover:-translate-y-0.5 hover:border-gold/50 hover:shadow-[0_24px_55px_-40px_rgba(18,38,61,0.65)]",
        false: "hover:border-gold/30",
      },
      compact: {
        true: "rounded-lg",
        false: "rounded-xl",
      },
    },
    defaultVariants: {
      tone: "white",
      interactive: false,
      compact: false,
    },
  },
);

type TileProps = VariantProps<typeof tileVariants> & {
  children: ReactNode;
  className?: string;
  href?: string;
};

export function Tile({
  children,
  className,
  href,
  tone,
  interactive,
  compact,
}: TileProps) {
  const classes = cn(tileVariants({ tone, interactive, compact }), className);

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return <article className={classes}>{children}</article>;
}

export function TileBody({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn("flex flex-1 flex-col p-6", className)}>{children}</div>;
}

export function TileTitle({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <h3
      className={cn(
        "font-heading text-lg font-semibold leading-snug text-navy",
        className,
      )}
    >
      {children}
    </h3>
  );
}

export function TileText({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p className={cn("text-sm leading-relaxed text-navy/70", className)}>
      {children}
    </p>
  );
}

export function TileFooter({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn("mt-auto pt-6", className)}>{children}</div>;
}

export function TileIcon({
  icon: Icon,
  size = "md",
  className,
}: {
  icon: LucideIcon;
  size?: "sm" | "md";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-md bg-ivory text-navy transition-colors group-hover:bg-navy group-hover:text-gold",
        size === "sm" ? "size-10" : "size-11",
        className,
      )}
    >
      <Icon className={size === "sm" ? "size-5" : "size-5"} strokeWidth={1.6} aria-hidden="true" />
    </span>
  );
}
