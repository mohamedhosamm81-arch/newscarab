import { fireEvent, render, screen } from "@testing-library/react";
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
    fireEvent.click(screen.getByRole("button", { name: "Email Mohamed Hossam Developer" }));
    expect(screen.getByRole("link", { name: "Gmail" })).toHaveAttribute(
      "href",
      "https://mail.google.com/mail/?view=cm&fs=1&to=mohamedhosamm81%40gmail.com",
    );
    expect(screen.getByRole("link", { name: "Outlook" })).toHaveAttribute(
      "href",
      "https://outlook.live.com/mail/0/deeplink/compose?to=mohamedhosamm81%40gmail.com",
    );
    expect(screen.getByRole("link", { name: "Email", exact: true })).toHaveAttribute(
      "href",
      "mailto:mohamedhosamm81@gmail.com",
    );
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
