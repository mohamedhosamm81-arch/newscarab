import type { PublicData } from "./public-data";

const MAX_AGE = 24 * 60 * 60 * 1000;
const key = (locale: string) => `ns.public.v1.${locale}`;
export function readLastPublicData(locale: string): { data: PublicData; updatedAt: number } | null {
  try {
    const raw = localStorage.getItem(key(locale));
    if (!raw) return null;
    const value = JSON.parse(raw) as { data?: PublicData; updatedAt?: number };
    if (
      !value.data ||
      value.data.source !== "db" ||
      !value.updatedAt ||
      Date.now() - value.updatedAt > MAX_AGE ||
      !Array.isArray(value.data.branches) ||
      !Array.isArray(value.data.links) ||
      !value.data.staffByBranch
    )
      return null;
    return { data: value.data, updatedAt: value.updatedAt };
  } catch {
    return null;
  }
}
export function saveLastPublicData(locale: string, data: PublicData) {
  if (data.source !== "db") return;
  try {
    localStorage.setItem(key(locale), JSON.stringify({ data, updatedAt: Date.now() }));
  } catch {
    /* optional */
  }
}
