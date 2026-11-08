import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { BRANCHES, LINKS, LUXOR_STAFF, groupStaff } from "@/data/seed";
import { csvCell, mailtoHref, safeExternalUrl, telHref, toInternationalPhone } from "@/lib/contact";
import { detectLocale, LOCALES } from "@/features/i18n/registry";
import { translate } from "@/features/i18n/dictionary";
import { buildLocaleHref } from "@/features/i18n/LocaleRedirect";

describe("phone", () => {
  it("converts 01003546917 to +201003546917", () =>
    expect(toInternationalPhone("01003546917")).toBe("+201003546917"));
  it("builds tel href", () => expect(telHref("01201303801")).toBe("tel:+201201303801"));
  it("rejects invalid numbers", () => {
    expect(toInternationalPhone("12345")).toBeNull();
    expect(toInternationalPhone("01903546917")).toBeNull();
  });
});

describe("links", () => {
  it("builds mailto with exact email", () =>
    expect(mailtoHref("ahmed.cashair@newscarab-luxor.com")).toBe(
      "mailto:ahmed.cashair@newscarab-luxor.com",
    ));
  it("returns null for missing email", () => expect(mailtoHref(null)).toBeNull());
  it("blocks javascript: and data:", () => {
    expect(safeExternalUrl("javascript:alert(1)")).toBeNull();
    expect(safeExternalUrl("data:text/html,x")).toBeNull();
    expect(safeExternalUrl("http://x.com")).toBeNull();
    expect(safeExternalUrl("https://www.newscarab.com")).not.toBeNull();
  });
  it("neutralizes CSV formulas", () => {
    expect(csvCell("=SUM(A1)")).toBe("'=SUM(A1)");
    expect(csvCell("@cmd")).toBe("'@cmd");
    expect(csvCell('a "b", c')).toBe('"a ""b"", c"');
  });
});

describe("seed data", () => {
  const g = groupStaff(LUXOR_STAFF);
  it("has 22 staff split 3/3/2/13/1", () => {
    expect(LUXOR_STAFF).toHaveLength(22);
    expect([
      g.management.length,
      g.accounting.length,
      g.cashier.length,
      g.sales.length,
      g.delivery.length,
    ]).toEqual([3, 3, 2, 13, 1]);
  });
  it("keeps exact sales order", () => {
    expect(g.sales.map((s) => s.name)).toEqual([
      "Mohamed Turk",
      "Abdallah Atia",
      "Ibrahim Ahmed",
      "Ramadan Abdelsalam",
      "Taib Farid",
      "Karam Ibrahim",
      "Mohamed Selem",
      "Mahmoud Mansour",
      "Ashraf Ahmed",
      "Mona Ahmed",
      "Azhar Reda",
      "Zenab Ahmed",
      "Aya Mahmoud",
    ]);
    expect(g.sales[5]?.email).toBe("karm.salesman@newscarab-luxor.com");
  });
  it("every staff member has an email, including Hesham and Arafa", () => {
    expect(LUXOR_STAFF.filter((s) => s.email === null)).toEqual([]);
    const byName = (n: string) => LUXOR_STAFF.find((s) => s.name === n);
    expect(byName("Hesham Sharara")).toMatchObject({
      department: "accounting",
      email: "hesham.accountant@newscarab-luxor.com",
    });
    expect(byName("Arafa Abdellatef")).toMatchObject({
      department: "delivery",
      email: "arafa.delivryman@newscarab-luxor.com",
    });
  });
  it("has 3 links + 3 branches with 2 coming soon", () => {
    expect(LINKS).toHaveLength(3);
    expect(LINKS.map((l) => l.id)).toEqual(["instagram", "website", "tiktok"]);
    expect(LINKS[2]?.url).toBe("https://www.tiktok.com/@new.scarab.jewell");
    expect(BRANCHES.filter((b) => b.comingSoon)).toHaveLength(2);
  });
});

describe("i18n", () => {
  const read = (c: string) =>
    JSON.parse(readFileSync(`src/locales/${c}/common.json`, "utf8")) as Record<string, string>;
  const en = read("en");
  const vars = (s: string) => (s.match(/{{\w+}}/g) ?? []).sort().join();
  it("has 13 locale folders", () =>
    expect(readdirSync("src/locales").sort()).toEqual(LOCALES.map((l) => l.code).sort()));
  for (const { code } of LOCALES) {
    it(`${code} matches English keys and placeholders`, () => {
      const d = read(code);
      expect(Object.keys(d).sort()).toEqual(Object.keys(en).sort());
      for (const k of Object.keys(en)) {
        expect(d[k]?.trim()).toBeTruthy();
        expect(vars(d[k] ?? "")).toBe(vars(en[k] ?? ""));
      }
    });
  }
  it("maps regional tags", () => {
    expect(detectLocale(null, ["fr-CA"])).toBe("fr");
    expect(detectLocale(null, ["pt-BR"])).toBe("pt");
    expect(detectLocale(null, ["zh-TW"])).toBe("zh");
    expect(detectLocale(null, ["sw-KE"])).toBe("en");
    expect(detectLocale("de", ["fr"])).toBe("de");
  });
  it("falls back to English for missing keys", () =>
    expect(translate({}, "action.call")).toBe("Call"));
  it("redirect keeps ?src=qr", () =>
    expect(buildLocaleHref("fr", "/branch/luxor", "?src=qr")).toBe("/fr/branch/luxor?src=qr"));
});

import { buildFallback, loadWithFallback } from "@/features/shared/public-data";
import {
  feedbackSchema,
  isRateLimited,
  linkSchema,
  staffSchema,
  LIMITS,
} from "@/features/shared/schemas";
import enDict from "@/locales/en/common.json";

describe("fallback + schemas", () => {
  it("uses bundled data when the database fails", async () => {
    const d = await loadWithFallback(() => Promise.reject(new Error("down")), enDict, 50);
    expect(d.source).toBe("fallback");
    expect(d.staffByBranch["luxor"]).toHaveLength(22);
  });
  it("uses bundled data on timeout", async () => {
    const d = await loadWithFallback(() => new Promise(() => undefined), enDict, 20);
    expect(d.source).toBe("fallback");
  });
  it("fallback has 3 links and 3 branches", () => {
    const f = buildFallback(enDict);
    expect([f.links.length, f.branches.length]).toEqual([3, 3]);
    expect(f.links[2]).toMatchObject({
      id: "tiktok",
      label: "TikTok",
      icon: "tiktok",
      translated: false,
    });
  });
  const base = {
    branchSlug: "luxor",
    rating: 5,
    category: "praise",
    name: "Sara",
    message: "Lovely",
    language: "ar",
  };
  it("accepts valid feedback", () => expect(feedbackSchema.safeParse(base).success).toBe(true));
  it("rejects rating 0, empty message, honeypot, long message", () => {
    expect(feedbackSchema.safeParse({ ...base, rating: 0 }).success).toBe(false);
    expect(feedbackSchema.safeParse({ ...base, message: "  " }).success).toBe(false);
    expect(feedbackSchema.safeParse({ ...base, website: "spam" }).success).toBe(false);
    expect(feedbackSchema.safeParse({ ...base, message: "x".repeat(1001) }).success).toBe(false);
  });
  it("requires the sender name and caps it at 80 characters", () => {
    expect(feedbackSchema.safeParse({ ...base, name: "" }).success).toBe(false);
    expect(feedbackSchema.safeParse({ ...base, name: "   " }).success).toBe(false);
    expect(feedbackSchema.safeParse({ ...base, name: "x".repeat(81) }).success).toBe(false);
    const { name: _omit, ...noName } = base;
    expect(feedbackSchema.safeParse(noName).success).toBe(false);
  });
  it("link schema rejects javascript:", () =>
    expect(
      linkSchema.safeParse({ label: "x", url: "javascript:alert(1)", icon: "website" }).success,
    ).toBe(false));
  it("staff schema validates phone", () => {
    expect(
      staffSchema.safeParse({ name: "A", department: "management", phone: "01003546917" }).success,
    ).toBe(true);
    expect(
      staffSchema.safeParse({ name: "A", department: "management", phone: "123" }).success,
    ).toBe(false);
  });
  it("rate limit allows 20 feedback entries and blocks the 21st", () => {
    expect(LIMITS.feedbackPerHour).toBe(20);
    expect(isRateLimited(19, LIMITS.feedbackPerHour)).toBe(false);
    expect(isRateLimited(20, LIMITS.feedbackPerHour)).toBe(true);
  });
  it("rate limit allows 300 scans and blocks the 301st", () => {
    expect(LIMITS.scansPerHour).toBe(300);
    expect(isRateLimited(299, LIMITS.scansPerHour)).toBe(false);
    expect(isRateLimited(300, LIMITS.scansPerHour)).toBe(true);
  });
});

import { qrTarget } from "@/features/admin/tabs/QrTab";
import { toCsv } from "@/lib/csv";
import { passwordScore } from "@/features/admin/PasswordStrength";
describe("admin helpers", () => {
  it("QR encodes unprefixed URL with ?src=qr", () =>
    expect(qrTarget("https://www.newscarab.com", "/luxor")).toBe(
      "https://www.newscarab.com/luxor?src=qr",
    ));
  it("CSV export neutralizes formulas", () =>
    expect(toCsv(["m"], [["=HYPERLINK(1)"]])).toBe("m\r\n'=HYPERLINK(1)"));
  it("password under 12 chars scores 0", () => expect(passwordScore("Ab1!short")).toBe(0));
});
