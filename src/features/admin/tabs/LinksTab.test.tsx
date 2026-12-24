import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { officialLinkRows, officialLinkValues } from "@/features/shared/official-links";
import { safeExternalUrl } from "@/lib/contact";

const mocks = vi.hoisted(() => ({ update: vi.fn(), insert: vi.fn(), eq: vi.fn(), order: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({ order: mocks.order }),
      update: mocks.update,
      insert: mocks.insert,
    }),
  },
}));
import LinksTab from "./LinksTab";

beforeEach(() => {
  vi.clearAllMocks();
  mocks.order.mockResolvedValue({ data: [], error: null });
  mocks.eq.mockResolvedValue({ error: null });
  mocks.update.mockReturnValue({ eq: mocks.eq });
  mocks.insert.mockResolvedValue({ error: null });
});
afterEach(cleanup);

function renderEditor() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <LinksTab />
    </QueryClientProvider>,
  );
}

describe("official link visibility", () => {
  it.each(["instagram", "website", "tiktok", "facebook", "x"])(
    "saving a blank %s URL hides it and saving HTTPS shows it",
    (icon) => {
      const empty = officialLinkValues({ label: "Link", icon, url: "   " });
      expect(empty).toMatchObject({ url: "", is_active: false });
      expect(safeExternalUrl(empty.url)).toBeNull();
      expect(
        officialLinkValues({ label: "Link", icon, url: " https://example.com/profile " }),
      ).toMatchObject({ url: "https://example.com/profile", is_active: true });
    },
  );
  it("rejects unsafe and incomplete URLs", () => {
    for (const url of ["javascript:alert(1)", "http://example.com", "facebook.com/profile"])
      expect(() => officialLinkValues({ label: "Facebook", icon: "facebook", url })).toThrow();
  });
  it("provides Facebook and X fields without duplicating existing rows", () => {
    const rows = officialLinkRows([
      {
        id: "existing",
        label: "Facebook",
        icon: "facebook",
        url: "",
        is_active: false,
        sort_order: 1,
      },
    ]);
    expect(rows.filter((row) => row.icon === "facebook")).toHaveLength(1);
    expect(rows.find((row) => row.icon === "x")).toMatchObject({
      id: null,
      url: "",
      is_active: false,
    });
  });
  it("adds a new Facebook link from the empty admin field", async () => {
    renderEditor();
    const field = await screen.findByDisplayValue("Facebook");
    const panel = field.closest("li")!;
    fireEvent.change(panel.querySelector('input[dir="ltr"]')!, {
      target: { value: "https://facebook.com/example" },
    });
    fireEvent.click(panel.querySelector("button")!);
    await waitFor(() =>
      expect(mocks.insert).toHaveBeenCalledWith(
        expect.objectContaining({
          icon: "facebook",
          url: "https://facebook.com/example",
          is_active: true,
        }),
      ),
    );
  });
  it("clears an existing URL and re-enables it when a URL is added", async () => {
    const row = {
      id: "saved",
      label: "X",
      icon: "x",
      url: "https://x.com/example",
      is_active: true,
      sort_order: 5,
    };
    mocks.order.mockResolvedValue({ data: [row], error: null });
    renderEditor();
    fireEvent.change(await screen.findByDisplayValue(row.url), { target: { value: "" } });
    const panel = screen.getByDisplayValue("X").closest("li")!;
    fireEvent.click(panel.querySelector("button")!);
    await waitFor(() =>
      expect(mocks.update).toHaveBeenCalledWith({
        label: "X",
        icon: "x",
        url: "",
        is_active: false,
      }),
    );
    expect(mocks.eq).toHaveBeenCalledWith("id", "saved");
    await waitFor(() => expect(panel.querySelector("button")).not.toBeDisabled());
    fireEvent.change(panel.querySelector('input[dir="ltr"]')!, {
      target: { value: "https://x.com/new" },
    });
    fireEvent.click(panel.querySelector("button")!);
    await waitFor(() =>
      expect(mocks.update).toHaveBeenCalledWith({
        label: "X",
        icon: "x",
        url: "https://x.com/new",
        is_active: true,
      }),
    );
  });
});
