import { describe, expect, it } from "vitest";
import { branchBackground, HOME_BACKGROUND_BRANCH } from "@/features/branch/branchBackground";

describe("site background", () => {
  it("shows the lightweight site background behind every branch", () => {
    for (const slug of ["luxor", "giza", "aswan", "unknown"]) {
      expect(branchBackground(slug)).toMatch(/site-bg\.webp$/);
    }
  });
  it("uses the same background on the home page", () => {
    expect(branchBackground(HOME_BACKGROUND_BRANCH)).toBe(branchBackground("giza"));
  });
});

describe("mobile background", () => {
  it("offers a smaller phone-sized background first", async () => {
    const { BG_SRCSET } = await import("@/features/branch/branchBackground");
    expect(BG_SRCSET).toMatch(/site-bg-mobile\.webp 720w/);
  });
});
