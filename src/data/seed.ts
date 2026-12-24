/** Bundled copy of the shop data. Used directly now, and as the fallback once the database is connected. */
export const DEPARTMENTS = ["management", "accounting", "cashier", "sales", "delivery"] as const;
export type Department = (typeof DEPARTMENTS)[number];

export type LinkIcon = "instagram" | "website" | "tiktok" | "facebook" | "x";
export interface SiteLink {
  id: string;
  label: string;
  /** Translation key; null keeps the label as-is (platform names). */
  labelKey: "links.website" | null;
  url: string;
  icon: LinkIcon;
}

export interface Branch {
  slug: string;
  nameKey: "branches.luxor" | "branches.giza" | "branches.aswan";
  email: string | null;
  isActive: boolean;
  comingSoon: boolean;
}

export interface StaffMember {
  name: string;
  department: Department;
  email: string | null;
  phone: string | null;
}

export const COMPANY_EMAIL = "Newscarabjewelery@newscarab.com";

export const LINKS: readonly SiteLink[] = [
  {
    id: "instagram",
    label: "Instagram",
    labelKey: null,
    url: "https://www.instagram.com/newscarab",
    icon: "instagram",
  },
  {
    id: "website",
    label: "Website",
    labelKey: "links.website",
    url: "https://www.newscarab.com",
    icon: "website",
  },
  {
    id: "tiktok",
    label: "TikTok",
    labelKey: null,
    url: "https://www.tiktok.com/@new.scarab.jewell",
    icon: "tiktok",
  },
];

export const BRANCHES: readonly Branch[] = [
  {
    slug: "luxor",
    nameKey: "branches.luxor",
    email: "newscarab@newscarab-luxor.com",
    isActive: true,
    comingSoon: false,
  },
  { slug: "giza", nameKey: "branches.giza", email: null, isActive: true, comingSoon: true },
  { slug: "aswan", nameKey: "branches.aswan", email: null, isActive: true, comingSoon: true },
];

const m = (name: string, phone: string, email: string): StaffMember => ({
  name,
  department: "management",
  phone,
  email,
});
const s = (department: Department, name: string, email: string | null): StaffMember => ({
  name,
  department,
  email,
  phone: null,
});

export const LUXOR_STAFF: readonly StaffMember[] = [
  m("Mr. Medhat Basry", "01003546917", "medhat.manager@newscarab-luxor.com"),
  m("Mr. Ahmed Habashy", "01201303801", "ahmed.manager@newscarab-luxor.com"),
  m("Mr. Elia Ayad", "01204298803", "elia.manager@newscarab-luxor.com"),
  s("accounting", "Malek Medhat", "malek.accountant@newscarab-luxor.com"),
  s("accounting", "Mostafa Kamal", "mostafa.accountant@newscarab-luxor.com"),
  s("accounting", "Hesham Sharara", "hesham.accountant@newscarab-luxor.com"),
  s("cashier", "Ahmed Elsayem", "ahmed.cashair@newscarab-luxor.com"),
  s("cashier", "Nada Ahmed", "nada.cashair@newscarab-luxor.com"),
  s("sales", "Mohamed Turk", "mohamedturk.salesman@newscarab-luxor.com"),
  s("sales", "Abdallah Atia", "abdallah.salesman@newscarab-luxor.com"),
  s("sales", "Ibrahim Ahmed", "ibrahim.salesman@newscarab-luxor.com"),
  s("sales", "Ramadan Abdelsalam", "ramadan.salesman@newscarab-luxor.com"),
  s("sales", "Taib Farid", "taib.salesman@newscarab-luxor.com"),
  s("sales", "Karam Ibrahim", "karm.salesman@newscarab-luxor.com"),
  s("sales", "Mohamed Selem", "selem.salesman@newscarab-luxor.com"),
  s("sales", "Mahmoud Mansour", "mahmoud.salesman@newscarab-luxor.com"),
  s("sales", "Ashraf Ahmed", "ashraf.salesman@newscarab-luxor.com"),
  s("sales", "Mona Ahmed", "mona.sales@newscarab-luxor.com"),
  s("sales", "Azhar Reda", "azhar.sales@newscarab-luxor.com"),
  s("sales", "Zenab Ahmed", "zenab.sales@newscarab-luxor.com"),
  s("sales", "Aya Mahmoud", "aya.sales@newscarab-luxor.com"),
  s("delivery", "Arafa Abdellatef", "arafa.delivryman@newscarab-luxor.com"),
];

export function groupStaff(staff: readonly StaffMember[]): Record<Department, StaffMember[]> {
  const groups = Object.fromEntries(DEPARTMENTS.map((d) => [d, [] as StaffMember[]])) as Record<
    Department,
    StaffMember[]
  >;
  for (const member of staff) groups[member.department].push(member);
  return groups;
}
