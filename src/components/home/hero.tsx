import { useTranslations } from "next-intl";
import {
  ArrowRight,
  BusFront,
  Car,
  CarFront,
  ShieldCheck,
} from "lucide-react";
import { BookingWidget } from "@/components/home/booking-widget";
import { AppButton } from "@/components/shared/app-button";
import { MediaFrame } from "@/components/shared/media-frame";

const heroImage =
  process.env.NEXT_PUBLIC_HERO_IMAGE || "/images/hero-fleet.jpeg";

export function Hero() {
  const t = useTranslations();

  const services = [
    { icon: CarFront, label: t("booking.tabs.taxi") },
    { icon: BusFront, label: t("booking.tabs.bus") },
    { icon: Car, label: t("booking.tabs.car") },
  ];

  return (
    <section className="relative isolate overflow-hidden bg-navy pt-12 text-white lg:pt-16">
      <div className="absolute inset-0 -z-30 lg:left-[38%]">
        <MediaFrame
          src={heroImage}
          alt={t("hero.artAlt")}
          icon="taxi"
          aspect="h-full w-full"
          className="absolute inset-0"
          imageClassName="object-[68%_center] md:object-center"
          sizes="100vw"
          priority
        />
      </div>
      <div className="absolute inset-0 -z-20 bg-gradient-to-r from-navy via-navy/95 to-navy/45 lg:via-navy/85 lg:to-navy/10" />
      <div className="absolute inset-0 -z-20 bg-gradient-to-t from-navy/95 via-navy/20 to-transparent" />
      <div className="hero-grid absolute inset-0 -z-10 opacity-70" aria-hidden="true" />

      <div className="container-site relative pb-12 lg:pb-16">
        <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-white/5 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold backdrop-blur-sm">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              {t("hero.eyebrow")}
            </div>

            <h1 className="mt-6 text-balance font-heading text-[2.5rem] font-semibold leading-[1.06] tracking-tight sm:text-5xl lg:text-[4.15rem]">
              {t("hero.headline")}
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">
              {t("hero.support")}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <AppButton href="/#booking" variant="gold" size="lg">
                {t("hero.primaryCta")}
                <ArrowRight className="size-4" aria-hidden="true" />
              </AppButton>
              <AppButton href="/our-fleet" variant="light" size="lg">
                {t("hero.secondaryCta")}
              </AppButton>
            </div>

            <p className="mt-6 inline-flex items-start gap-2 text-xs leading-relaxed text-white/60 sm:text-sm">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-gold" aria-hidden="true" />
              {t("hero.note")}
            </p>
          </div>

          <div className="hidden lg:block">
            <div className="ml-auto max-w-md rounded-xl border border-white/15 bg-navy/55 p-6 shadow-[0_40px_100px_-55px_rgba(0,0,0,0.9)] backdrop-blur-md">
              <div className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-gold">
                <ShieldCheck className="size-3" aria-hidden="true" />
                {t("booking.badge")}
              </div>
              <h2 className="mt-4 font-heading text-2xl font-semibold text-white">
                {t("booking.title")}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-white/65">
                {t("booking.subtitle")}
              </p>

              <div className="mt-6 flex items-center gap-3" aria-hidden="true">
                <span className="size-2 rounded-full bg-gold" />
                <span className="h-px flex-1 border-t border-dashed border-white/25" />
                <span className="size-2 rounded-full border border-gold" />
              </div>

              <ul className="mt-5 flex flex-wrap gap-2">
                {services.map(({ icon: Icon, label }) => (
                  <li
                    key={label}
                    className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-white/80"
                  >
                    <Icon className="size-4 text-gold" aria-hidden="true" />
                    {label}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div id="booking" className="relative z-10 mt-12 scroll-mt-24">
          <BookingWidget />
        </div>
      </div>
    </section>
  );
}
