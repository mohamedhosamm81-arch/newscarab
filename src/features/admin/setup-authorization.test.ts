import { describe, expect, it } from "vitest";
import { authorizeSetupKey } from "./setup-authorization";

// Fixture only: never used in a hosted environment.
const fixture = "local-fixture-owner-key-32-characters-only";

describe("first-owner setup authorization", () => {
  it("fails closed without a configured private key", async () => {
    expect(await authorizeSetupKey(fixture, undefined)).toBe(false);
    expect(await authorizeSetupKey(fixture, "")).toBe(false);
  });
  it("refuses a configuration shorter than 32 characters", async () => {
    expect(await authorizeSetupKey("x".repeat(31), "x".repeat(31))).toBe(false);
  });
  it("rejects an incorrect key and non-string input", async () => {
    expect(await authorizeSetupKey(`${fixture}wrong`, fixture)).toBe(false);
    expect(await authorizeSetupKey(null, fixture)).toBe(false);
  });
  it("allows only an exact private-key match", async () => {
    expect(await authorizeSetupKey(fixture, fixture)).toBe(true);
    expect(await authorizeSetupKey(fixture.toUpperCase(), fixture)).toBe(false);
  });
});
