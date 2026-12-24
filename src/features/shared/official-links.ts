import type { LinkIcon } from "@/data/seed";
import { linkSchema } from "./schemas";

export const OFFICIAL_PLATFORMS: readonly { icon: LinkIcon; label: string }[] = [
  { icon: "instagram", label: "Instagram" },
  { icon: "website", label: "Website" },
  { icon: "tiktok", label: "TikTok" },
  { icon: "facebook", label: "Facebook" },
  { icon: "x", label: "X" },
];

export interface OfficialLinkRow {
  id: string | null;
  label: string;
  url: string;
  icon: string;
  is_active: boolean;
  sort_order: number;
}

/** Missing platforms get empty editor fields, never invented public URLs. */
export function officialLinkRows(rows: OfficialLinkRow[]): OfficialLinkRow[] {
  return [
    ...rows,
    ...OFFICIAL_PLATFORMS.filter((platform) => !rows.some((row) => row.icon === platform.icon)).map(
      (platform, index) => ({
        id: null,
        label: platform.label,
        url: "",
        icon: platform.icon,
        is_active: false,
        sort_order: Math.max(0, ...rows.map((row) => row.sort_order)) + index + 1,
      }),
    ),
  ];
}

export function officialLinkValues(input: { label: string; url: string; icon: string }) {
  const values = linkSchema.parse(input);
  return { ...values, is_active: values.url !== "" };
}
