import type { AvailabilityKind } from "./types";

export type AvailabilityResource = {
  /** Stable database key. Never reuse or rename a key. */
  key: string;
  kind: AvailabilityKind;
  /** English display name used by the admin console. */
  label: string;
  /** Message catalogue key for the public pages, when the resource is public. */
  titleKey?: string;
};

/**
 * Every resource whose availability the operations team can publish. Keys are
 * stable identifiers: renaming one would orphan the stored status.
 */
export const availabilityCatalogue: readonly AvailabilityResource[] = [
  {
    key: "fleet.sedan",
    kind: "FLEET",
    label: "Sedan",
    titleKey: "fleet.categories.sedan",
  },
  {
    key: "fleet.suv",
    kind: "FLEET",
    label: "SUV",
    titleKey: "fleet.categories.suv",
  },
  {
    key: "fleet.muv",
    kind: "FLEET",
    label: "MUV",
    titleKey: "fleet.categories.muv",
  },
  {
    key: "fleet.tempo",
    kind: "FLEET",
    label: "Tempo Traveller",
    titleKey: "fleet.categories.tempoTraveller",
  },
  {
    key: "fleet.miniBus",
    kind: "FLEET",
    label: "Mini Bus",
    titleKey: "fleet.categories.miniBus",
  },
  {
    key: "fleet.luxuryBus",
    kind: "FLEET",
    label: "Luxury Bus",
    titleKey: "fleet.categories.luxuryBus",
  },
  {
    key: "service.taxi",
    kind: "SERVICE",
    label: "Taxi Services",
    titleKey: "services.items.taxi.title",
  },
  {
    key: "service.bus",
    kind: "SERVICE",
    label: "Bus Charter",
    titleKey: "services.items.bus.title",
  },
  {
    key: "service.chauffeur",
    kind: "SERVICE",
    label: "Chauffeur-Driven Rentals",
    titleKey: "services.items.chauffeur.title",
  },
  {
    key: "service.selfDrive",
    kind: "SERVICE",
    label: "Self-Drive Rentals",
    titleKey: "services.items.selfDrive.title",
  },
  {
    key: "service.corporate",
    kind: "SERVICE",
    label: "Corporate Transport",
    titleKey: "pages.corporate.title",
  },
];

const catalogueByKey = new Map(
  availabilityCatalogue.map((resource) => [resource.key, resource]),
);

export function getAvailabilityResource(key: string): AvailabilityResource | null {
  return catalogueByKey.get(key) ?? null;
}

export function isKnownAvailabilityKey(key: string): boolean {
  return catalogueByKey.has(key);
}
