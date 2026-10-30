import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";

const mocks = vi.hoisted(() => ({
  signIn: vi.fn(),
  reset: vi.fn(),
  change: vi.fn(),
  signOut: vi.fn(),
  getUser: vi.fn(),
  getSession: vi.fn(),
  rpc: vi.fn(),
  aal: vi.fn(),
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc: mocks.rpc,
    auth: {
      getUser: mocks.getUser,
      getSession: mocks.getSession,
      signInWithPassword: mocks.signIn,
      resetPasswordForEmail: mocks.reset,
      signOut: mocks.signOut,
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: vi.fn() } } }),
      mfa: { getAuthenticatorAssuranceLevel: mocks.aal },
    },
  },
}));
vi.mock("./access.functions", () => ({ changeAdminPassword: mocks.change }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
import { LoginForm } from "./LoginForm";
import { PasswordChangeForm } from "./PasswordChangeForm";
import { useAdminAuth } from "./useAdminAuth";

beforeEach(() => {
  vi.clearAllMocks();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("handover UI with mocked Auth; no hosted accounts", () => {
  it("gives a generic wrong-password error", async () => {
    mocks.signIn.mockResolvedValue({ error: { message: "private provider detail" } });
    render(<LoginForm />);
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "test@example.invalid" } });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "mock-only-not-a-credential" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign in", exact: true }));
    await waitFor(() =>
      expect(screen.getByRole("alert").textContent).toBe("Invalid email or password"),
    );
  });
  it("requests recovery at the current domain and does not enumerate addresses", async () => {
    mocks.reset.mockResolvedValue({ error: { message: "unknown account" } });
    render(<LoginForm />);
    fireEvent.click(screen.getByRole("button", { name: "Forgot password?" }));
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "test@example.invalid" } });
    fireEvent.click(screen.getByRole("button", { name: "Send reset email" }));
    await waitFor(() =>
      expect(mocks.reset).toHaveBeenCalledWith("test@example.invalid", {
        redirectTo: `${window.location.origin}/reset-password`,
      }),
    );
    expect((await screen.findByRole("status")).textContent).toContain(
      "If this address has an account",
    );
  });
  it("only advances first-login handover after a successful password update", async () => {
    const done = vi.fn();
    mocks.change.mockResolvedValueOnce({ ok: false }).mockResolvedValueOnce({ ok: true });
    render(<PasswordChangeForm required onDone={done} />);
    for (const label of ["Current password", "New password", "Confirm new password"])
      fireEvent.change(screen.getByLabelText(label), {
        target: { value: label === "Current password" ? "mock-old-value" : "mock-new-value" },
      });
    fireEvent.click(screen.getByRole("button", { name: "Update password" }));
    await waitFor(() => expect(mocks.change).toHaveBeenCalledTimes(1));
    expect(done).not.toHaveBeenCalled();
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Update password" })).not.toBeDisabled(),
    );
    fireEvent.click(screen.getByRole("button", { name: "Update password" }));
    await waitFor(() => expect(done).toHaveBeenCalledTimes(1));
  });
  it("signs out exactly at 30 idle minutes and clears private query data", async () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    qc.setQueryData(["private-admin"], "private-row");
    mocks.getUser.mockResolvedValue({ data: { user: { id: "mock-user" } } });
    mocks.getSession.mockResolvedValue({ data: { session: { user: { id: "mock-user" } } } });
    mocks.aal.mockResolvedValue({ data: { currentLevel: "aal2", nextLevel: "aal2" } });
    mocks.rpc.mockImplementation((name: string) =>
      Promise.resolve({ data: name === "has_role", error: null }),
    );
    mocks.signOut.mockResolvedValue({ error: null });
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={qc}>{children}</QueryClientProvider>
    );
    const hook = renderHook(() => useAdminAuth(), { wrapper });
    await waitFor(() => expect(hook.result.current.state.status).toBe("admin"));
    vi.useFakeTimers();
    act(() => {
      window.dispatchEvent(new Event("pointerdown"));
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1_799_999);
    });
    expect(mocks.signOut).not.toHaveBeenCalled();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1);
    });
    expect(mocks.signOut).toHaveBeenCalledTimes(1);
    expect(qc.getQueryData(["private-admin"])).toBeUndefined();
    expect(hook.result.current.state.status).toBe("signed-out");
  });
});
