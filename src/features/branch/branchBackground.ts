import luxorBg from "@/assets/luxor-branch-bg.jpeg.asset.json";

const BACKGROUNDS: Record<string, string> = {
  luxor: luxorBg.url,
};

/** Branch whose shop photo also backs the home page. */
export const HOME_BACKGROUND_BRANCH = "luxor";

/** Shop photo shown behind a branch page, or null when the branch has none. */
export function branchBackground(slug: string): string | null {
  return BACKGROUNDS[slug] ?? null;
}
