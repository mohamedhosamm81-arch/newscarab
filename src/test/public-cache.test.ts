import { beforeEach, describe, expect, it } from "vitest";
import { readLastPublicData, saveLastPublicData } from "@/features/shared/public-cache";
import { buildFallback } from "@/features/shared/public-data";
import en from "@/locales/en/common.json";

describe("last good public data", () => {
  beforeEach(() => localStorage.clear());
  it("keeps languages separate", () => {
    const d = { ...buildFallback(en), source: "db" as const };
    saveLastPublicData("ar", d);
    expect(readLastPublicData("ar")?.data).toEqual(d);
    expect(readLastPublicData("en")).toBeNull();
  });
  it("never overwrites good data with fallback", () => {
    saveLastPublicData("en", { ...buildFallback(en), source: "db" });
    saveLastPublicData("en", buildFallback(en));
    expect(readLastPublicData("en")?.data.source).toBe("db");
  });
  it("expires cached data after 24 hours", () => {
    localStorage.setItem(
      "ns.public.v1.en",
      JSON.stringify({
        data: { ...buildFallback(en), source: "db" },
        updatedAt: Date.now() - 86400001,
      }),
    );
    expect(readLastPublicData("en")).toBeNull();
  });
});
