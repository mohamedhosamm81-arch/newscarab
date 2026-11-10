export const FALLBACK_RECIPIENT_KEY = "rating_fallback_email";
export const DEVELOPER_RECIPIENT = {
  name: "Mohamed Hossam Developer",
  email: "mhosamm89@gmail.com",
} as const;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const isValidEmail = (v: string | null | undefined): v is string =>
  !!v && EMAIL_RE.test(v.trim());

export function selectableEmailRecipients(
  contacts: { name: string; email: string | null }[],
): { name: string; email: string }[] {
  const recipients = new Map<string, { name: string; email: string }>();
  for (const contact of [...contacts, DEVELOPER_RECIPIENT]) {
    if (isValidEmail(contact.email)) {
      recipients.set(contact.email, { name: contact.name, email: contact.email });
    }
  }
  return [...recipients.values()];
}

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

/**
 * A reply-to address only when the visitor typed a real email. Anything else (a phone
 * number, a partial address) makes the whole notification fail to send, so it is dropped.
 */
export function replyToIfValid(
  contact: string | null | undefined,
): string | undefined {
  return isValidEmail(contact) ? contact.trim() : undefined;
}
