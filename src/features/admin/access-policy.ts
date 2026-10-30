export const PASSWORD_MIN = 12;
export const IDLE_LOGOUT_MS = 30 * 60 * 1000;

export function adminAccessStep(
  isAdmin: boolean,
  mustChange: boolean,
  current: string | null | undefined,
  next: string | null | undefined,
) {
  if (!isAdmin) return "forbidden";
  if (mustChange) return "password-required";
  if (next === "aal2" && current !== "aal2") return "mfa-required";
  if (current !== "aal2") return "mfa-enrollment";
  return "admin";
}
