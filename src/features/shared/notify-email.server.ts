/** Forwards each saved customer message to the shop inbox through the linked Gmail account. */
export const NOTIFY_TO = "malek.accountant@newscarab-luxor.com";

const GATEWAY_URL = "https://connector-gateway.lovable.dev/google_mail/gmail/v1";

const b64 = (s: string) =>
  btoa(Array.from(new TextEncoder().encode(s), (b) => String.fromCharCode(b)).join(""));
const header = (v: string) => (/^[\x00-\x7F]*$/.test(v) ? v : `=?UTF-8?B?${b64(v)}?=`);
const clean = (v: string) => v.replace(/[\r\n]+/g, " ").slice(0, 200);

export function buildRawEmail(to: string, subject: string, body: string): string {
  const email = [
    `To: ${to}`,
    `Subject: ${header(clean(subject))}`,
    "MIME-Version: 1.0",
    'Content-Type: text/plain; charset="UTF-8"',
    "",
    body,
  ].join("\r\n");
  return b64(email).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export interface NotifyInput {
  branch: string;
  staff: string[];
  name: string;
  rating: number;
  category: string;
  message: string;
  contact: string | null;
  language: string;
}

export async function notifyNewMessage(n: NotifyInput): Promise<void> {
  const lovableKey = process.env["LOVABLE_API_KEY"];
  const gmailKey = process.env["GOOGLE_MAIL_API_KEY"];
  if (!lovableKey || !gmailKey) {
    console.error("gmail notify skipped: missing keys");
    return;
  }
  const subject = `New ${n.category} from ${n.name} (${n.rating}★) – ${n.branch}`;
  const body = [
    `Branch: ${n.branch}`,
    `Team member(s): ${n.staff.length ? n.staff.join(", ") : "—"}`,
    `From: ${n.name}`,
    `Contact: ${n.contact ?? "—"}`,
    `Rating: ${n.rating} / 5`,
    `Type: ${n.category}`,
    `Language: ${n.language}`,
    "",
    "Message:",
    n.message,
  ].join("\n");
  const res = await fetch(`${GATEWAY_URL}/users/me/messages/send`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${lovableKey}`,
      "X-Connection-Api-Key": gmailKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ raw: buildRawEmail(NOTIFY_TO, subject, body) }),
  });
  if (!res.ok) console.error(`gmail notify failed [${res.status}]: ${await res.text()}`);
}
