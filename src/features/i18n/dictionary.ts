import en from "@/locales/en/common.json";
import type { Dict, LocaleCode, TKey } from "./registry";

const loaders = import.meta.glob<{ default: Partial<Dict> }>("../../locales/*/common.json");

/** Loads only the active language; missing keys fall back to English. */
export async function loadDictionary(code: LocaleCode): Promise<Dict> {
  if (code === "en") return en;
  const loader = loaders[`../../locales/${code}/common.json`];
  if (!loader) return en;
  const mod = await loader();
  return { ...en, ...stripEmpty(mod.default) };
}

function stripEmpty(dict: Partial<Dict>): Partial<Dict> {
  return Object.fromEntries(
    Object.entries(dict).filter(([, v]) => typeof v === "string" && v.trim() !== ""),
  );
}

export function translate(dict: Partial<Dict>, key: TKey, vars?: Record<string, string>): string {
  let text = dict[key] ?? en[key];
  if (vars) for (const [k, v] of Object.entries(vars)) text = text.replaceAll(`{{${k}}}`, v);
  return text;
}
