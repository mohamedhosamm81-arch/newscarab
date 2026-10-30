import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { db } from "../api";
import { draftFeedbackReply } from "../reply.functions";

type Status = "none" | "draft" | "approved";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * AI-drafted reply in the customer's language. Nothing is ever sent automatically:
 * the admin edits, approves, and only then gets copy / open-in-email / WhatsApp buttons.
 */
export function ReplyDraft({
  id,
  language,
  contact,
  draft,
  status,
}: {
  id: string;
  language: string;
  contact: string | null;
  draft: string | null;
  status: Status;
}) {
  const generate = useServerFn(draftFeedbackReply);
  const qc = useQueryClient();
  const [text, setText] = useState(draft ?? "");
  const [st, setSt] = useState<Status>(status);
  const [busy, setBusy] = useState(false);
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin", "feedback"] });

  async function makeDraft() {
    setBusy(true);
    try {
      const r = await generate({ data: { id } });
      setText(r.draft);
      setSt("draft");
    } catch {
      toast.error("Could not draft a reply. Please try again.");
    }
    setBusy(false);
  }

  async function save(next: Status) {
    const value = text.trim();
    if (!value) {
      toast.error("The reply is empty.");
      return;
    }
    const { error } = await db
      .from("feedback")
      .update({
        reply_draft: value.slice(0, 2000),
        reply_status: next,
        reply_approved_at: next === "approved" ? new Date().toISOString() : null,
      })
      .eq("id", id);
    if (error) {
      toast.error("Could not save the reply.");
      return;
    }
    setSt(next);
    void refresh();
    toast.success(next === "approved" ? "Reply approved — ready to send" : "Draft saved");
  }

  const c = contact?.trim() ?? "";
  const phoneDigits = c.replace(/[^\d+]/g, "");
  const isEmail = EMAIL_RE.test(c);
  const isPhone = !isEmail && /^\+?\d{8,15}$/.test(phoneDigits);
  const waNumber = phoneDigits.startsWith("+")
    ? phoneDigits.slice(1)
    : phoneDigits.startsWith("0")
      ? `2${phoneDigits}`
      : phoneDigits;

  if (st === "none" && !text) {
    return (
      <button className="btn-gold btn-gold-sm mt-3 w-auto" onClick={makeDraft} disabled={busy}>
        {busy ? "Drafting…" : "Draft a reply"}
      </button>
    );
  }

  return (
    <div className="mt-3 border-l-2 border-gold/60 pl-3">
      <div className="flex items-center justify-between gap-2">
        <span className="label-gold">
          Reply ({st === "approved" ? "approved" : "draft – needs your approval"})
        </span>
      </div>
      <textarea
        className="field mt-1 min-h-28"
        lang={language}
        dir="auto"
        value={text}
        maxLength={2000}
        aria-label="Reply text"
        onChange={(e) => {
          setText(e.target.value);
          if (st === "approved") setSt("draft");
        }}
      />
      <div className="mt-2 flex flex-wrap gap-2">
        <button className="btn-gold btn-gold-sm w-auto" onClick={makeDraft} disabled={busy}>
          {busy ? "Drafting…" : "Redraft"}
        </button>
        {st !== "approved" && (
          <button className="btn-gold btn-gold-sm w-auto" onClick={() => save("draft")}>
            Save draft
          </button>
        )}
        {st !== "approved" && (
          <button
            className="btn-gold btn-gold-sm w-auto bg-gold text-primary-foreground"
            onClick={() => save("approved")}
          >
            Approve
          </button>
        )}
        {st === "approved" && (
          <>
            <button
              className="btn-gold btn-gold-sm w-auto"
              onClick={() =>
                navigator.clipboard.writeText(text).then(() => toast.success("Copied"))
              }
            >
              Copy
            </button>
            {isEmail && (
              <a
                className="btn-gold btn-gold-sm w-auto"
                href={`mailto:${c}?subject=${encodeURIComponent("New Scarab Jewellery")}&body=${encodeURIComponent(text)}`}
              >
                Open in email
              </a>
            )}
            {isPhone && (
              <a
                className="btn-gold btn-gold-sm w-auto"
                target="_blank"
                rel="noopener noreferrer"
                href={`https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`}
              >
                Open in WhatsApp
              </a>
            )}
          </>
        )}
      </div>
      {st === "approved" && !isEmail && !isPhone && (
        <p className="mt-1 text-xs text-muted-foreground">
          No contact details were left — copy the reply to use it elsewhere.
        </p>
      )}
    </div>
  );
}
