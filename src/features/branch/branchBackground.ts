import luxorBg from "@/assets/luxor-branch-bg.jpeg.asset.json";

const BACKGROUNDS: Record<string, string> = {
  luxor: luxorBg.url,
};

/** Shop photo shown behind a branch page, or null when the branch has none. */
export function branchBackground(slug: string): string | null {
  return BACKGROUNDS[slug] ?? null;
}
