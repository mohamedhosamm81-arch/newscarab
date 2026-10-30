import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { LOCALES, type LocaleCode } from "@/features/i18n/registry";
import { db, useAdminMutation } from "../api";
import { LocaleToggles } from "./LocaleToggles";

type Kind = "branch" | "link" | "setting";
interface Item {
  id: string;
  label: string;
  kind: Kind;
  fields: ("name" | "address" | "label" | "value")[];
}
interface Tr {
  parent: string;
  locale: string;
  name?: string | null;
  address?: string | null;
  label?: string | null;
  value?: string | null;
}

function useTranslationData() {
  return useQuery({
    queryKey: ["admin", "translations"],
    queryFn: async () => {
      const [b, l, bt, lt, st] = await Promise.all([
        db.from("branches").select("id, name").order("sort_order"),
        db.from("links").select("id, label, icon").order("sort_order"),
        db.from("branch_translations").select("branch_id, locale, name, address"),
        db.from("link_translations").select("link_id, locale, label"),
        db.from("site_settings_translations").select("key, locale, value"),
      ]);
      const items: Item[] = [
        ...(b.data ?? []).map((x) => ({
          id: x.id,
          label: `Branch · ${x.name}`,
          kind: "branch" as const,
          fields: ["name", "address"] as Item["fields"],
        })),
        ...(l.data ?? [])
          .filter((x) => x.icon === "website")
          .map((x) => ({
            id: x.id,
            label: `Link · ${x.label}`,
            kind: "link" as const,
            fields: ["label"] as Item["fields"],
          })),
        { id: "subtitle", label: "Site subtitle", kind: "setting", fields: ["value"] },
        {
          id: "company_email_label",
          label: "Company email button",
          kind: "setting",
          fields: ["value"],
        },
      ];
      const trs: Tr[] = [
        ...(bt.data ?? []).map((x) => ({
          parent: x.branch_id,
          locale: x.locale,
          name: x.name,
          address: x.address,
        })),
        ...(lt.data ?? []).map((x) => ({ parent: x.link_id, locale: x.locale, label: x.label })),
        ...(st.data ?? []).map((x) => ({ parent: x.key, locale: x.locale, value: x.value })),
      ];
      return { items, trs };
    },
  });
}

export default function TranslationsTab() {
  const { data } = useTranslationData();
  const [itemId, setItemId] = useState("subtitle");
  const [locale, setLocale] = useState<LocaleCode>("fr");
  const item = data?.items.find((i) => i.id === itemId);
  const tr = data?.trs.find((t) => t.parent === itemId && t.locale === locale);
  const missing = (code: string) =>
    !data?.trs.some(
      (t) => t.parent === itemId && t.locale === code && item?.fields.some((f) => t[f]),
    );

  return (
    <div className="flex flex-col gap-4">
      <LocaleToggles />
      <div className="max-w-sm">
        <label className="label-gold" htmlFor="tr-item">
          Item
        </label>
        <select
          id="tr-item"
          className="field"
          value={itemId}
          onChange={(e) => setItemId(e.target.value)}
        >
          {data?.items.map((i) => (
            <option key={i.id} value={i.id}>
              {i.label}
            </option>
          ))}
        </select>
      </div>
      <div role="tablist" className="flex flex-wrap gap-2">
        {LOCALES.map((l) => (
          <button
            key={l.code}
            role="tab"
            aria-selected={locale === l.code}
            onClick={() => setLocale(l.code)}
            className={`btn-gold btn-gold-sm w-auto ${locale === l.code ? "bg-gold text-primary-foreground" : ""}`}
          >
            {l.code.toUpperCase()}{" "}
            {missing(l.code) && (
              <span aria-label="missing" className="text-destructive">
                •
              </span>
            )}
          </button>
        ))}
      </div>
      {item && <Editor key={`${itemId}-${locale}`} item={item} locale={locale} tr={tr} />}
      <p className="text-xs text-muted-foreground">
        A red dot means the translation is missing; visitors then see the English text. Interface
        texts (buttons, headings) live in the language files.
      </p>
    </div>
  );
}

function Editor({ item, locale, tr }: { item: Item; locale: LocaleCode; tr: Tr | undefined }) {
  const [vals, setVals] = useState<Record<string, string>>(
    Object.fromEntries(item.fields.map((f) => [f, tr?.[f] ?? ""])),
  );
  const save = useAdminMutation(async () => {
    const v = (k: string) => (vals[k]?.trim() ? vals[k]!.trim().slice(0, 300) : null);
    if (item.kind === "branch")
      return db
        .from("branch_translations")
        .upsert(
          { branch_id: item.id, locale, name: v("name"), address: v("address") },
          { onConflict: "branch_id,locale" },
        );
    if (item.kind === "link")
      return db
        .from("link_translations")
        .upsert(
          { link_id: item.id, locale, label: v("label") ?? "" },
          { onConflict: "link_id,locale" },
        );
    return db
      .from("site_settings_translations")
      .upsert({ key: item.id, locale, value: v("value") ?? "" }, { onConflict: "key,locale" });
  }, [["admin", "translations"]]);
  const dir = LOCALES.find((l) => l.code === locale)?.dir;
  return (
    <div className="panel flex flex-col gap-3" lang={locale} dir={dir}>
      {item.fields.map((f) => (
        <div key={f}>
          <label className="label-gold" htmlFor={`tr-${f}`}>
            {f}
          </label>
          <input
            id={`tr-${f}`}
            className="field"
            value={vals[f] ?? ""}
            onChange={(e) => setVals({ ...vals, [f]: e.target.value })}
          />
        </div>
      ))}
      <button
        className="btn-gold btn-gold-sm w-auto self-start"
        onClick={() => save.mutate(undefined)}
      >
        Save {locale.toUpperCase()}
      </button>
    </div>
  );
}
