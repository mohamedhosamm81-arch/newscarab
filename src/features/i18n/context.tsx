import { createContext, useContext, useMemo, type ReactNode } from "react";
import en from "@/locales/en/common.json";
import { translate } from "./dictionary";
import type { Dict, LocaleCode, TKey } from "./registry";

interface I18nValue {
  locale: LocaleCode;
  t: (key: TKey, vars?: Record<string, string>) => string;
}

const I18nContext = createContext<I18nValue>({ locale: "en", t: (k, v) => translate(en, k, v) });

export function I18nProvider({
  locale,
  dict,
  children,
}: {
  locale: LocaleCode;
  dict: Dict;
  children: ReactNode;
}) {
  const value = useMemo<I18nValue>(
    () => ({ locale, t: (k, v) => translate(dict, k, v) }),
    [locale, dict],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  return useContext(I18nContext);
}
