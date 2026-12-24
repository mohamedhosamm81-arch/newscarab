import { z } from "zod";
import { LOCALES } from "@/features/i18n/registry";

export const LIMITS = {
  messageMax: 1000,
  contactMax: 120,
  feedbackPerHour: 20,
  scansPerHour: 300,
  rateWindowMs: 60 * 60 * 1000,
  dataTimeoutMs: 3000,
  publicCacheMs: 60_000,
} as const;

const localeCodes = LOCALES.map((l) => l.code) as [string, ...string[]];
export const localeSchema = z.enum(localeCodes);

export const FEEDBACK_CATEGORIES = ["praise", "feedback", "complaint"] as const;

/** Single source of truth for feedback: used by the form and the server handler. Messages are translation keys. */
export const feedbackSchema = z.object({
  branchSlug: z.string().regex(/^[a-z0-9-]{1,40}$/),
  rating: z.number({ error: "error.rating" }).int().min(1, "error.rating").max(5, "error.rating"),
  category: z.enum(FEEDBACK_CATEGORIES, { error: "error.required" }),
  /** Sender name is required so the team knows who wrote the rating. */
  name: z.string().trim().min(1, "error.required").max(80, "error.tooLong"),
  message: z.string().trim().min(1, "error.required").max(LIMITS.messageMax, "error.tooLong"),
  contact: z.string().trim().max(LIMITS.contactMax, "error.tooLong").optional().or(z.literal("")),
  staffId: z.string().uuid().optional().or(z.literal("")),
  /** Several team members can receive the same rating; one row is stored per person. */
  staffIds: z.array(z.string().uuid()).max(30).optional(),
  language: localeSchema,
  /** Honeypot: real visitors never see or fill this. */
  website: z.string().max(0).optional().or(z.literal("")),
  visitorId: z.string().uuid().optional(),
});
export type FeedbackInput = z.infer<typeof feedbackSchema>;

export const scanSchema = z.object({
  visitorId: z.string().uuid().optional(),
  path: z.string().max(200),
  source: z.enum(["qr", "direct"]),
  language: localeSchema,
  branchSlug: z
    .string()
    .regex(/^[a-z0-9-]{1,40}$/)
    .optional(),
});

export const staffSchema = z.object({
  name: z.string().trim().min(1).max(80),
  department: z.enum(["management", "accounting", "cashier", "sales", "delivery"]),
  title: z.string().trim().max(80).optional().or(z.literal("")),
  email: z.string().trim().email().max(120).optional().or(z.literal("")),
  phone: z
    .string()
    .trim()
    .regex(/^01[0125]\d{8}$/)
    .optional()
    .or(z.literal("")),
});

export const linkSchema = z.object({
  label: z.string().trim().min(1).max(60),
  url: z
    .string()
    .trim()
    .url()
    .max(500)
    .refine((u) => u.startsWith("https://"), "https only")
    .or(z.string().trim().length(0)),
  icon: z.enum(["instagram", "website", "tiktok", "facebook", "x"]),
});

/** Pure sliding-window check used by the server rate limiter. */
export function isRateLimited(recentCount: number, limit: number): boolean {
  return recentCount >= limit;
}
