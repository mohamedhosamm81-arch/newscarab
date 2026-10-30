import { describe, expect, it } from "vitest";
import { boundedRequest, SCAN_BODY_MAX, SERVER_FUNCTION_BODY_MAX } from "./request-body";

describe("bounded public request bodies", () => {
  it("preserves a valid request body before RPC parsing", async () => {
    const request = new Request("https://example.invalid/_serverFn/x", {
      method: "POST",
      body: '{"message":"hello"}',
    });
    const safe = await boundedRequest(request, SERVER_FUNCTION_BODY_MAX);
    expect(await safe?.text()).toBe('{"message":"hello"}');
  });
  it("rejects a server-function body above 16384 bytes without content-length", async () => {
    const request = new Request("https://example.invalid/_serverFn/x", {
      method: "POST",
      body: "x".repeat(16385),
    });
    expect(SERVER_FUNCTION_BODY_MAX).toBe(16384);
    expect(await boundedRequest(request, SERVER_FUNCTION_BODY_MAX)).toBeNull();
  });
  it("rejects a declared oversized body before reading", async () => {
    const request = new Request("https://example.invalid/_serverFn/x", {
      method: "POST",
      headers: { "content-length": "20000" },
      body: "x",
    });
    expect(await boundedRequest(request, SERVER_FUNCTION_BODY_MAX)).toBeNull();
  });
  it("uses bytes not characters for the 2048-byte scan boundary", async () => {
    expect(SCAN_BODY_MAX).toBe(2048);
    const exact = new Request("https://example.invalid/api/public/scans", {
      method: "POST",
      body: "é".repeat(1024),
    });
    expect(await (await boundedRequest(exact, SCAN_BODY_MAX))?.text()).toHaveLength(1024);
    const over = new Request("https://example.invalid/api/public/scans", {
      method: "POST",
      body: "é".repeat(1025),
    });
    expect(await boundedRequest(over, SCAN_BODY_MAX)).toBeNull();
  });
});
