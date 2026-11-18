import siteBg from "@/assets/site-bg.webp";

/** Branch whose background also backs the home page. */
export const HOME_BACKGROUND_BRANCH = "luxor";

/** Background shown behind every branch page and the home page (lightweight WebP). */
export function branchBackground(_slug: string): string | null {
  return siteBg;
}
