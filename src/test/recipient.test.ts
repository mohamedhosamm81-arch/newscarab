import { describe, expect, it } from "vitest";
import { resolveRatingRecipient } from "@/features/feedback/recipient";

describe("rating notification recipient", () => {
  it("uses the selected team member's email when present", () => {
    expect(resolveRatingRecipient("sales@newscarab.com", "boss@newscarab.com")).toBe(
      "sales@newscarab.com",
    );
  });
  it("falls back when no team member was selected", () => {
    expect(resolveRatingRecipient(undefined, "boss@newscarab.com")).toBe("boss@newscarab.com");
  });
  it("falls back when the team member has no email address", () => {
    expect(resolveRatingRecipient("", "boss@newscarab.com")).toBe("boss@newscarab.com");
    expect(resolveRatingRecipient(null, "boss@newscarab.com")).toBe("boss@newscarab.com");
  });
  it("returns null when neither is set", () => {
    expect(resolveRatingRecipient(null, "")).toBeNull();
  });
});
