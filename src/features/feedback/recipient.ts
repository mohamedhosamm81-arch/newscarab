export const FALLBACK_RECIPIENT_KEY = "rating_fallback_email";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const isValidEmail = (v: string | null | undefined): v is string =>
  !!v && EMAIL_RE.test(v.trim());

/**
 * Who a new rating notification goes to: the chosen team member's email when they have one,
 * otherwise the admin-configured fallback recipient. Returns null when neither exists.
 */
export function resolveRatingRecipient(
  staffEmail: string | null | undefined,
  fallbackEmail: string | null | undefined,
): string | null {
  if (isValidEmail(staffEmail)) return staffEmail.trim();
  if (isValidEmail(fallbackEmail)) return fallbackEmail.trim();
  return null;
}
