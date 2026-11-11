import { describe, expect, it } from "vitest";
import { branchBackground, HOME_BACKGROUND_BRANCH } from "@/features/branch/branchBackground";

describe("branch page background", () => {
  it("shows the shop photo behind the Luxor branch page", () => {
    const bg = branchBackground("luxor");
    expect(bg).toMatch(/^\/__l5e\/assets-v1\//);
    expect(bg).toMatch(/luxor-branch-bg\.jpeg$/);
  });
  it("shows no photo behind branches without one", () => {
    expect(branchBackground("giza")).toBeNull();
    expect(branchBackground("aswan")).toBeNull();
    expect(branchBackground("unknown")).toBeNull();
  });
  it("shows the same photo behind the home page as behind the Luxor branch", () => {
    const home = branchBackground(HOME_BACKGROUND_BRANCH);
    expect(HOME_BACKGROUND_BRANCH).toBe("luxor");
    expect(home).toBe(branchBackground("luxor"));
    expect(home).toMatch(/luxor-branch-bg\.jpeg$/);
  });
});
