import { describe, expect, it } from "vitest";
import { adminAccessStep, IDLE_LOGOUT_MS, PASSWORD_MIN } from "./access-policy";

describe("admin handover rules", () => {
  it("requires first-login password change even with MFA", () =>
    expect(adminAccessStep(true, true, "aal2", "aal2")).toBe("password-required"));
  it("requires MFA enrollment after password change", () =>
    expect(adminAccessStep(true, false, "aal1", "aal1")).toBe("mfa-enrollment"));
  it("requires authenticator challenge for an enrolled password-only session", () =>
    expect(adminAccessStep(true, false, "aal1", "aal2")).toBe("mfa-required"));
  it("admits only a verified admin with completed password change", () =>
    expect(adminAccessStep(true, false, "aal2", "aal2")).toBe("admin"));
  it("does not grant admin to ordinary users", () =>
    expect(adminAccessStep(false, false, "aal2", "aal2")).toBe("forbidden"));
  it("uses the required 30-minute idle timeout", () => expect(IDLE_LOGOUT_MS).toBe(1_800_000));
  it("requires at least twelve password characters", () => expect(PASSWORD_MIN).toBe(12));
});
