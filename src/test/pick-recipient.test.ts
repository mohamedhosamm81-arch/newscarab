import { describe, expect, it } from "vitest";
import { addRecipient } from "@/features/feedback/pickRecipient";

describe("rating recipients", () => {
  it("keeps several chosen people and never duplicates one", () => {
    expect(addRecipient(["a"], "b")).toEqual(["a", "b"]);
    expect(addRecipient(["a", "b"], "a")).toEqual(["a", "b"]);
  });
});
