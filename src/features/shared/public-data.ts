import {
  BRANCHES,
  COMPANY_EMAIL,
  LINKS,
  LUXOR_STAFF,
  type Department,
  type LinkIcon,
} from "@/data/seed";
import type { Dict } from "@/features/i18n/registry";

export interface PublicLink {
  id: string;
  label: string;
  url: string;
  icon: LinkIcon;
  translated: boolean;
}
export interface PublicBranch {
  slug: string;
  name: string;
  address: string | null;
  email: string | null;
  comingSoon: boolean;
}
export interface PublicStaff {
  id: string | null;
  name: string;
  department: Department;
  title: string | null;
  email: string | null;
  phone: string | null;
}

export interface PublicData {
  source: "db" | "fallback";
  subtitle: string;
  companyEmail: string;
  companyEmailLabel: string;
  links: PublicLink[];
  branches: PublicBranch[];
  staffByBranch: Record<string, PublicStaff[]>;
  enabledLocales: string[];
}

/** Builds the page data from the bundled seed + translations, used when the database is slow or unreachable. */
export function buildFallback(dict: Dict): PublicData {
  return {
    source: "fallback",
    subtitle: dict["brand.subtitle"],
    companyEmail: COMPANY_EMAIL,
    companyEmailLabel: dict["links.companyEmail"],
    links: LINKS.map((l) => ({
      id: l.id,
      label: l.labelKey ? dict[l.labelKey] : l.label,
      url: l.url,
      icon: l.icon,
      translated: !!l.labelKey,
    })),
    branches: BRANCHES.map((b) => ({
      slug: b.slug,
      name: dict[b.nameKey],
      address: b.slug === "luxor" ? dict["branch.luxorAddress"] : null,
      email: b.email,
      comingSoon: b.comingSoon,
    })),
    enabledLocales: [],
    staffByBranch: {
      luxor: LUXOR_STAFF.map((s) => ({
        id: null,
        name: s.name,
        department: s.department,
        title: null,
        email: s.email,
        phone: s.phone,
      })),
    },
  };
}

export function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), ms);
    promise.then(
      (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      (e: unknown) => {
        clearTimeout(timer);
        reject(e instanceof Error ? e : new Error("failed"));
      },
    );
  });
}

/** Never throws: returns database data, or the bundled fallback on error/timeout. */
export async function loadWithFallback(
  fetcher: () => Promise<PublicData | null>,
  dict: Dict,
  ms: number,
): Promise<PublicData> {
  try {
    const data = await withTimeout(fetcher(), ms);
    return data ?? buildFallback(dict);
  } catch {
    return buildFallback(dict);
  }
}
