import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import en from "@/locales/en/common.json";
import ar from "@/locales/ar/common.json";
import { I18nProvider } from "@/features/i18n/context";
import { DeveloperSection } from "@/features/branch/DeveloperSection";
import { DEVELOPER_RECIPIENT } from "@/features/feedback/recipient";
import { LUXOR_STAFF } from "@/data/seed";

const renderIn = (locale: "en" | "ar", dict: typeof en) =>
  render(
    <I18nProvider locale={locale} dict={dict}>
      <DeveloperSection />
    </I18nProvider>,
  );

describe("developer team section", () => {
  it("shows the developer with the exact name, title and email", () => {
    renderIn("en", en);
    expect(screen.getByText("Mohamed Hossam Developer")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Developer" })).toBeInTheDocument();
    expect(screen.getAllByText("Developer")).toHaveLength(2);
    expect(screen.getByText("mohamedhosamm81@gmail.com")).toBeInTheDocument();
    const link = screen.getByRole("link", { name: "Email Mohamed Hossam Developer" });
    expect(link).toHaveAttribute("href", "mailto:mohamedhosamm81@gmail.com");
  });

  it("renders in Arabic with the localised heading", () => {
    renderIn("ar", ar);
    expect(screen.getByText("المطور")).toBeInTheDocument();
    expect(screen.getByText("مطور")).toBeInTheDocument();
    expect(screen.getByText("mohamedhosamm81@gmail.com")).toBeInTheDocument();
  });

  it("keeps the developer out of stored staff records", () => {
    expect(LUXOR_STAFF).toHaveLength(22);
    expect(LUXOR_STAFF.some((s) => s.email === DEVELOPER_RECIPIENT.email)).toBe(false);
    expect(LUXOR_STAFF.some((s) => s.name === DEVELOPER_RECIPIENT.name)).toBe(false);
  });
});
