import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { BRANCHES, LINKS, LUXOR_STAFF, groupStaff } from "@/data/seed";
import { csvCell, mailtoHref, safeExternalUrl, telHref, toInternationalPhone } from "@/lib/contact";
import { detectLocale, LOCALES } from "@/features/i18n/registry";
import { translate } from "@/features/i18n/dictionary";
import { buildLocaleHref } from "@/features/i18n/LocaleRedirect";

describe("phone", () => {
  it("converts 01003546917 to +201003546917", () => expect(toInternationalPhone("01003546917")).toBe("+201003546917"));
  it("builds tel href", () => expect(telHref("01201303801")).toBe("tel:+201201303801"));
  it("rejects invalid numbers", () => {
    expect(toInternationalPhone("12345")).toBeNull();
    expect(toInternationalPhone("01903546917")).toBeNull();
  });
});

describe("links", () => {
  it("builds mailto with exact email", () => expect(mailtoHref("ahmed.cashair@newscarab-luxor.com")).toBe("mailto:ahmed.cashair@newscarab-luxor.com"));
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
    expect([g.management.length, g.accounting.length, g.cashier.length, g.sales.length, g.delivery.length]).toEqual([3, 3, 2, 13, 1]);
  });
  it("keeps exact sales order", () => {
    expect(g.sales.map((s) => s.name)).toEqual([
      "Mohamed Turk", "Abdallah Atia", "Ibrahim Ahmed", "Ramadan Abdelsalam", "Taib Farid", "Karam Ibrahim", "Mohamed Selem",
      "Mahmoud Mansour", "Ashraf Ahmed", "Mona Ahmed", "Azhar Reda", "Zenab Ahmed", "Aya Mahmoud",
    ]);
    expect(g.sales[5]?.email).toBe("karm.salesman@newscarab-luxor.com");
  });
  it("Hesham and Arafa have no email", () => {
    expect(LUXOR_STAFF.filter((s) => s.email === null).map((s) => s.name)).toEqual(["Hesham Sharara", "Arafa Abdellatef"]);
  });
  it("has 3 links + 3 branches with 2 coming soon", () => {
    expect(LINKS).toHaveLength(3);
    expect(BRANCHES.filter((b) => b.comingSoon)).toHaveLength(2);
  });
});

describe("i18n", () => {
  const read = (c: string) => JSON.parse(readFileSync(`src/locales/${c}/common.json`, "utf8")) as Record<string, string>;
  const en = read("en");
  const vars = (s: string) => (s.match(/{{\w+}}/g) ?? []).sort().join();
  it("has 13 locale folders", () => expect(readdirSync("src/locales").sort()).toEqual(LOCALES.map((l) => l.code).sort()));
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
  it("falls back to English for missing keys", () => expect(translate({}, "action.call")).toBe("Call"));
  it("redirect keeps ?src=qr", () => expect(buildLocaleHref("fr", "/branch/luxor", "?src=qr")).toBe("/fr/branch/luxor?src=qr"));
});
