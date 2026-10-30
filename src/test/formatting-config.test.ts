import { ESLint } from "eslint";
import { getFileInfo } from "prettier";
import { describe, expect, it } from "vitest";

const protectedFiles = [
  "src/integrations/supabase/previewAuthStorage.ts",
  "src/integrations/supabase/types.ts",
];
const maintainedFiles = [
  "src/integrations/supabase/auth-middleware.ts",
  "src/integrations/supabase/client.server.ts",
  "src/features/admin/access-policy.ts",
];
const eslint = new ESLint();
const badlyFormatted = "export const formattingProbe={value:1}\n";

describe("protected generated-file formatting boundary", () => {
  it.each(protectedFiles)("exempts only formatting in %s", async (filePath) => {
    const [result] = await eslint.lintText(badlyFormatted, { filePath });
    expect(result).toBeDefined();
    expect(result?.messages.some((message) => message.ruleId === "prettier/prettier")).toBe(
      false,
    );
    expect((await getFileInfo(filePath, { ignorePath: ".prettierignore" })).ignored).toBe(true);
  });

  it.each(maintainedFiles)("still rejects maintained formatting errors in %s", async (filePath) => {
    const [result] = await eslint.lintText(badlyFormatted, { filePath });
    expect(result?.messages.some((message) => message.ruleId === "prettier/prettier")).toBe(true);
    expect((await getFileInfo(filePath, { ignorePath: ".prettierignore" })).ignored).toBe(false);
  });

  it.each(protectedFiles)("still rejects semantic errors in %s", async (filePath) => {
    const [result] = await eslint.lintText("debugger;\n", { filePath });
    expect(result?.messages.some((message) => message.ruleId === "no-debugger")).toBe(true);
  });
});