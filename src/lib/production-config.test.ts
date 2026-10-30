import { describe, expect, it } from "vitest";
import { normalizeSiteOrigin, publicPageLinks, qrTarget, siteUrl } from "./site-config";
import { robotsText, sitemapXml } from "./search-documents";
import { withSecurityHeaders } from "./security-headers";

describe("production address rules", () => {
  it("accepts a verified HTTPS origin and normalizes its trailing slash", () => {
    expect(normalizeSiteOrigin("https://welcome.example.com/")).toBe("https://welcome.example.com");
  });
  it("rejects insecure URLs, credentials, paths and redirect injection", () => {
    for (const value of [
      "http://example.com",
      "https://user:pass@example.com",
      "https://example.com/path",
      "https://example.com?redirect=x",
    ])
      expect(() => normalizeSiteOrigin(value)).toThrow();
    expect(() => siteUrl("//external.example/path")).toThrow();
  });
  it("branch alternates and canonical stay on the branch, not the home page", () => {
    const links = publicPageLinks("fr", "/branch/luxor");
    expect(links[0]?.href).toBe("/fr/branch/luxor");
    expect(links.filter((l) => l.rel === "alternate")).toHaveLength(14);
    expect(links.every((l) => l.href.endsWith("/branch/luxor"))).toBe(true);
  });
  it("QR points only to an unprefixed public destination with src=qr", () => {
    expect(qrTarget("https://welcome.example.com", "/luxor")).toBe(
      "https://welcome.example.com/luxor?src=qr",
    );
    expect(() => qrTarget("https://welcome.example.com", "/en/branch/luxor")).toThrow();
    expect(() => qrTarget("https://welcome.example.com", "https://external.example")).toThrow();
  });
  it("search documents exclude hidden branches and disabled languages from their input", () => {
    const body = sitemapXml("https://welcome.example.com", ["luxor"], ["en", "fr"]);
    expect((body.match(/<loc>/g) ?? []).length).toBe(4);
    expect(body).toContain("https://welcome.example.com/fr/branch/luxor");
    expect(body).not.toContain("/ar");
    expect(body).not.toContain("/admin");
    expect(body).not.toContain("src=qr");
    expect(body).not.toContain("/branch/giza");
    expect(robotsText("https://welcome.example.com")).toContain(
      "Sitemap: https://welcome.example.com/sitemap.xml",
    );
  });
});

describe("response security", () => {
  it("adds security headers to catastrophic 500 responses and prevents caching", () => {
    const res = withSecurityHeaders(new Response("failure", { status: 500 }), "/en");
    expect(res.status).toBe(500);
    expect(res.headers.get("Content-Security-Policy")).toContain("object-src 'none'");
    expect(res.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(res.headers.get("Cache-Control")).toBe("no-store");
  });
  it("marks admin and recovery responses private and non-indexable", () => {
    for (const path of ["/admin", "/admin/setup", "/reset-password"]) {
      const res = withSecurityHeaders(new Response("page"), path);
      expect(res.headers.get("Cache-Control")).toBe("no-store");
      expect(res.headers.get("X-Robots-Tag")).toBe("noindex, nofollow");
    }
  });
  it("retains editor embedding and does not override public data cache headers", () => {
    const res = withSecurityHeaders(
      new Response("{}", { headers: { "Cache-Control": "public, max-age=60" } }),
      "/api/public/data",
    );
    expect(res.headers.get("Cache-Control")).toBe("public, max-age=60");
    expect(res.headers.get("Content-Security-Policy")).toContain("https://lovable.dev");
  });
});
