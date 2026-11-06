/** Google Maps links per branch slug. Branches without an entry show no location link. */
const MAPS_URLS: Record<string, string> = {
  luxor: "https://maps.app.goo.gl/4kaEdGhQNr9z8p448",
};

export function branchMapsUrl(slug: string): string | null {
  return MAPS_URLS[slug] ?? null;
}
