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
    case "facebook":
      return (
        <svg {...common}>
          <path d="M14 21v-8h3l.5-4H14V7c0-1.2.4-2 2-2h2V2.5c-.7-.1-1.7-.2-3-.2-3 0-5 1.8-5 5V9H7v4h3v8" />
        </svg>
      );
    case "x":
      return (
        <svg {...common}>
          <path d="M4 3h4l12 18h-4L4 3Zm16 0-7 8M4 21l7-8" />
        </svg>
      );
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

export function MapPinIcon() {
  return (
    <svg {...common} width={18} height={18}>
      <path d="M12 21s-6.5-5.4-6.5-10.2A6.5 6.5 0 0 1 12 4.3a6.5 6.5 0 0 1 6.5 6.5C18.5 15.6 12 21 12 21Z" />
      <circle cx="12" cy="10.6" r="2.4" />
    </svg>
  );
}

export function MapsArrowIcon() {
  return (
    <svg {...common} width={16} height={16} className="rtl:-scale-x-100">
      <path d="M5 12h13M13 6l6 6-6 6" />
    </svg>
  );
}

export function BackArrow() {
  return (
    <svg {...common} className="rtl:-scale-x-100">
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </svg>
  );
}
