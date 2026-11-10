import { describe, expect, it } from "vitest";
import {
  replyToIfValid,
  resolveRatingRecipient,
  selectableEmailRecipients,
} from "@/features/feedback/recipient";
import { mailtoHref } from "@/lib/contact";

describe("selectable developer email", () => {
  it("includes Mohamed with the exact requested name and email destination", () => {
    const developer = selectableEmailRecipients([]).find(
      (recipient) => recipient.name === "Mohamed Hossam Developer",
    );
    expect(developer?.email).toBe("mhosamm89@gmail.com");
    expect(mailtoHref(developer?.email)).toBe("mailto:mhosamm89@gmail.com");
  });
  it("preserves existing staff identities alongside the developer", () => {
    const staff = { name: "Ahmed cashair", email: "ahmed.cashair@newscarab-luxor.com" };
    expect(selectableEmailRecipients([staff])).toContainEqual(staff);
  });
});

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

describe("notification reply-to", () => {
  it("keeps a real contact email so Reply works", () => {
    expect(replyToIfValid("guest@example.com")).toBe("guest@example.com");
    expect(replyToIfValid("  guest@example.com  ")).toBe("guest@example.com");
  });
  it("drops a phone number or partial address instead of failing the send", () => {
    expect(replyToIfValid("01012345678")).toBeUndefined();
    expect(replyToIfValid("guest@example")).toBeUndefined();
    expect(replyToIfValid("")).toBeUndefined();
    expect(replyToIfValid(undefined)).toBeUndefined();
  });
});
