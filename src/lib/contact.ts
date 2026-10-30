const EGYPT_LOCAL_MOBILE = /^0(1[0125]\d{8})$/;
const EMAIL_PATTERN = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/;
const SAFE_URL_SCHEMES = new Set(["https:"]);

/** Converts an Egyptian local mobile (01003546917) to E.164 (+201003546917) so calls work from foreign SIMs. */
export function toInternationalPhone(local: string): string | null {
  const match = EGYPT_LOCAL_MOBILE.exec(local.replace(/[\s-]/g, ""));
  return match ? `+20${match[1]}` : null;
}

export function telHref(local: string): string | null {
  const intl = toInternationalPhone(local);
  return intl ? `tel:${intl}` : null;
}

export function isValidEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email);
}

export function mailtoHref(email: string | null | undefined): string | null {
  if (!email || !isValidEmail(email)) return null;
  return `mailto:${email}`;
}

/** Only https URLs are allowed for external links; blocks javascript:, data:, etc. */
export function safeExternalUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    return SAFE_URL_SCHEMES.has(parsed.protocol) ? parsed.toString() : null;
  } catch {
    return null;
  }
}

const FORMULA_PREFIX = /^[=+\-@\t\r]/;

/** Escapes one CSV cell and neutralizes spreadsheet formula injection. */
export function csvCell(value: unknown): string {
  let text = value === null || value === undefined ? "" : String(value);
  if (FORMULA_PREFIX.test(text)) text = `'${text}`;
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}
