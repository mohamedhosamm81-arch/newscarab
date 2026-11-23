import siteBg from "@/assets/site-bg.webp";
import siteBgMobile from "@/assets/site-bg-mobile.webp";

/** Branch whose background also backs the home page. */
export const HOME_BACKGROUND_BRANCH = "luxor";

/** Background shown behind every branch page and the home page (lightweight WebP). */
export function branchBackground(_slug: string): string | null {
  return siteBg;
}

/** Responsive sources: phones get the smaller file. */
export const BG_SRCSET = `${siteBgMobile} 720w, ${siteBg} 900w`;
export const BG_SIZES = "100vw";

/** Preload link so the background starts downloading before the page renders. */
export const bgPreloadLink = {
  rel: "preload",
  as: "image",
  href: siteBgMobile,
  imageSrcSet: BG_SRCSET,
  imageSizes: BG_SIZES,
  fetchPriority: "high",
} as const;
