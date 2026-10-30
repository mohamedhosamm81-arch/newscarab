import type en from "@/locales/en/common.json";

export type Dict = typeof en;
export type TKey = keyof Dict;

export interface LocaleConfig {
  code: string;
  nativeName: string;
  dir: "ltr" | "rtl";
  /** Google Fonts css2 family params for this script. */
  fonts: string;
}

const LATIN = "family=Cinzel:wght@400;600&family=Montserrat:wght@300;400;500;600";

export const LOCALES = [
  { code: "en", nativeName: "English", dir: "ltr", fonts: LATIN },
  { code: "fr", nativeName: "Français", dir: "ltr", fonts: LATIN },
  { code: "pl", nativeName: "Polski", dir: "ltr", fonts: LATIN },
  { code: "de", nativeName: "Deutsch", dir: "ltr", fonts: LATIN },
  { code: "pt", nativeName: "Português", dir: "ltr", fonts: LATIN },
  { code: "es", nativeName: "Español", dir: "ltr", fonts: LATIN },
  { code: "it", nativeName: "Italiano", dir: "ltr", fonts: LATIN },
  {
    code: "ru",
    nativeName: "Русский",
    dir: "ltr",
    fonts: "family=Cormorant+Garamond:wght@500;600&family=Montserrat:wght@300;400;500;600",
  },
  { code: "tr", nativeName: "Türkçe", dir: "ltr", fonts: LATIN },
  { code: "nl", nativeName: "Nederlands", dir: "ltr", fonts: LATIN },
  {
    code: "zh",
    nativeName: "中文",
    dir: "ltr",
    fonts: "family=Noto+Serif+SC:wght@500&family=Noto+Sans+SC:wght@400;500",
  },
  {
    code: "ja",
    nativeName: "日本語",
    dir: "ltr",
    fonts: "family=Noto+Serif+JP:wght@500&family=Noto+Sans+JP:wght@400;500",
  },
  { code: "ar", nativeName: "العربية", dir: "rtl", fonts: "family=Cairo:wght@400;500;600;700" },
] as const satisfies readonly LocaleConfig[];

export type LocaleCode = (typeof LOCALES)[number]["code"];
export const DEFAULT_LOCALE: LocaleCode = "en";
export const STORAGE_KEY = "ns.lang";

export function isLocale(value: string | undefined): value is LocaleCode {
  return LOCALES.some((l) => l.code === value);
}

export function getLocale(code: LocaleCode): LocaleConfig {
  return LOCALES.find((l) => l.code === code) ?? LOCALES[0];
}

export function fontHref(code: LocaleCode): string {
  return `https://fonts.googleapis.com/css2?${getLocale(code).fonts}&display=swap`;
}

/** Maps a BCP-47 tag (fr-CA, pt-BR, zh-TW) to a supported locale, or null. */
export function matchLocale(tag: string): LocaleCode | null {
  const base = tag.toLowerCase().split(/[-_]/)[0];
  return isLocale(base) ? base : null;
}

export function detectLocale(
  saved: string | null,
  browserLanguages: readonly string[],
): LocaleCode {
  if (saved && isLocale(saved)) return saved;
  for (const tag of browserLanguages) {
    const match = matchLocale(tag);
    if (match) return match;
  }
  return DEFAULT_LOCALE;
}

export function readSavedLocale(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function saveLocale(code: LocaleCode): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, code);
  } catch {
    /* storage unavailable (private mode) — choice simply isn't persisted */
  }
}
