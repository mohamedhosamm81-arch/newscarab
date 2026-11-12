import siteBg from "@/assets/gold-hieroglyphs-bg.png.asset.json";

/** Branch whose background also backs the home page. */
export const HOME_BACKGROUND_BRANCH = "luxor";

/** Background shown behind every branch page and the home page. */
export function branchBackground(_slug: string): string | null {
  return siteBg.url;
}
