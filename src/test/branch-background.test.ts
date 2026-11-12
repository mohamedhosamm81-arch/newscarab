import { describe, expect, it } from "vitest";
import { branchBackground, HOME_BACKGROUND_BRANCH } from "@/features/branch/branchBackground";

describe("site background", () => {
  it("shows the gold hieroglyphs background behind every branch", () => {
    for (const slug of ["luxor", "giza", "aswan", "unknown"]) {
      expect(branchBackground(slug)).toMatch(/gold-hieroglyphs-bg\.png$/);
    }
  });
  it("uses the same background on the home page", () => {
    expect(branchBackground(HOME_BACKGROUND_BRANCH)).toBe(branchBackground("giza"));
  });
});
