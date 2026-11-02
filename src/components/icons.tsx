import type { LinkIcon } from "@/data/seed";

const common = {
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  "aria-hidden": true,
} as const;

export function BrandIcon({ name }: { name: LinkIcon | "mail" }) {
  switch (name) {
    case "instagram":
      return (
        <svg {...common}>
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
        </svg>
      );
    case "website":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.5 2.8 2.5 15.2 0 18M12 3c-2.5 2.8-2.5 15.2 0 18" />
        </svg>
      );
    case "tiktok":
      return (
        <svg {...common}>
          <path d="M13.8 3.5v10.5" />
          <circle cx="10.6" cy="14" r="3.2" />
          <path d="M13.8 3.5c.4 2.8 2.4 4.7 5.2 5" />
        </svg>
      );
    case "mail":
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="14" rx="1" />
          <path d="m3 7 9 6 9-6" />
        </svg>
      );
  }
}

export function GlobeIcon() {
  return <BrandIcon name="website" />;
}

export function BackArrow() {
  return (
    <svg {...common} className="rtl:-scale-x-100">
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </svg>
  );
}
