import { beforeEach, describe, expect, it, vi } from "vitest";

const calls = vi.hoisted(() => ({ rpc: vi.fn(), createUser: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    const builder = {
      inputValidator: () => builder,
      handler: (fn: unknown) => fn,
    };
    return builder;
  },
}));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: { rpc: calls.rpc, auth: { admin: { createUser: calls.createUser } } },
}));
import { bootstrapAdmin, getSetupStatus } from "./setup.functions";

const runBootstrap = bootstrapAdmin as unknown as (input: {
  data: unknown;
}) => Promise<{ ok: boolean; code?: string }>;
const runStatus = getSetupStatus as unknown as () => Promise<{ open: boolean; locked: boolean }>;

beforeEach(() => vi.clearAllMocks());

describe("owner verification precedes all privileged setup calls", () => {
  it("does not query the backend when setup is unconfigured", async () => {
    vi.stubEnv("ADMIN_SETUP_KEY", "");
    try {
      expect(await runStatus()).toEqual({ open: false, locked: true });
      expect(calls.rpc).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllEnvs();
    }
  });
  it("rejects an unauthorized request before Auth creation or database access", async () => {
    vi.stubEnv("ADMIN_SETUP_KEY", "mock-private-configuration-for-local-test-only");
    try {
      const result = await runBootstrap({
        data: {
          email: "fixture@example.invalid",
          password: "mock-password-not-a-real-account",
          setupKey: "wrong-private-key-for-local-test-only",
        },
      });
      expect(result).toEqual({ ok: false, code: "unauthorized" });
      expect(calls.rpc).not.toHaveBeenCalled();
      expect(calls.createUser).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllEnvs();
    }
  });
});
