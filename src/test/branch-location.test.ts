import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { branchMapsUrl } from "@/features/branch/branchMaps";

describe("branch page location link", () => {
  it("opens the Luxor branch pin in Google Maps", () => {
    expect(branchMapsUrl("luxor")).toBe("https://maps.app.goo.gl/4kaEdGhQNr9z8p448");
  });

  it("shows no location link for branches without a pin", () => {
    expect(branchMapsUrl("giza")).toBeNull();
    expect(branchMapsUrl("aswan")).toBeNull();
    expect(branchMapsUrl("unknown")).toBeNull();
  });

  it("gives every language a label for the location link", () => {
    const codes = readdirSync("src/locales").filter((c) =>
      readFileSync(join("src/locales", c, "common.json"), "utf8"),
    );
    expect(codes.length).toBe(13);
    for (const code of codes) {
      const dict = JSON.parse(readFileSync(join("src/locales", code, "common.json"), "utf8"));
      expect(dict["branch.openMaps"], code).toBeTruthy();
    }
  });
});
