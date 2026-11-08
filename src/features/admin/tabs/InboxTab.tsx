import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { LOCALES } from "@/features/i18n/registry";
import { downloadBlob, toCsv } from "@/lib/csv";
import { FallbackRecipient } from "./FallbackRecipient";
import { ReplyDraft } from "./ReplyDraft";
import { TranslatedMessage } from "./TranslatedMessage";
import { db, useAdminMutation, useBranches } from "../api";
import { Pagination, PAGE_SIZE } from "@/components/admin/Pagination";
import { toast } from "sonner";

const STATUSES = ["new", "read", "resolved"] as const;
type Status = (typeof STATUSES)[number];
const KEYS = [["admin", "feedback"]];

export default function InboxTab() {
  const { data: branches } = useBranches();
  const [f, setF] = useState({ branch: "", rating: "", status: "", language: "" });
  const [page, setPage] = useState(0);
  const [exporting, setExporting] = useState(false);
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "feedback", f, page],
    queryFn: async () => {
      let q = db
        .from("feedback")
        .select(
          "id, sender_name, rating, category, message, message_en, reply_draft, reply_status, contact, language, status, created_at, branch_id, staff:staff_id(name)",
        )
        .order("created_at", { ascending: false })
        .order("id", { ascending: false })
        .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
      if (f.branch) q = q.eq("branch_id", f.branch);
      if (f.rating) q = q.eq("rating", Number(f.rating));
      if (f.status) q = q.eq("status", f.status as Status);
      if (f.language) q = q.eq("language", f.language);
      const { data, error } = await q;
      if (error) throw error;
      return data;
    },
  });
  const setStatus = useAdminMutation(
    async ({ id, status }: { id: string; status: Status }) =>
      db.from("feedback").update({ status }).eq("id", id),
    KEYS,
  );
  const purge = useAdminMutation(
    async () => {
      if (!window.confirm("Delete all ratings older than 12 months?"))
        return { error: { message: "cancelled" } };
      const cutoff = new Date(Date.now() - 365 * 864e5).toISOString();
      return db.from("feedback").delete().lt("created_at", cutoff);
    },
    KEYS,
    "Old ratings deleted",
  );
  const fmt = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" });
  const branchName = (id: string) => branches?.find((b) => b.id === id)?.name ?? "";

  async function exportCsv() {
    setExporting(true);
    try {
      const all: NonNullable<typeof data> = [];
      for (let offset = 0; ; offset += 500) {
        let q = db
          .from("feedback")
          .select(
            "id, sender_name, rating, category, message, message_en, reply_draft, reply_status, contact, language, status, created_at, branch_id, staff:staff_id(name)",
          )
          .order("created_at", { ascending: false })
          .order("id", { ascending: false })
          .range(offset, offset + 499);
        if (f.branch) q = q.eq("branch_id", f.branch);
        if (f.rating) q = q.eq("rating", Number(f.rating));
        if (f.status) q = q.eq("status", f.status as Status);
        if (f.language) q = q.eq("language", f.language);
        const result = await q;
        if (result.error) throw result.error;
        all.push(...result.data);
        if (result.data.length < 500) break;
      }
      const rows = all.map((r) => [
        r.created_at,
        branchName(r.branch_id),
        r.sender_name ?? "",
        r.rating,
        r.category,
        r.message,
        r.message_en ?? "",
        r.contact ?? "",
        r.language,
        r.status,
        r.staff?.name ?? "",
      ]);
      downloadBlob(
        toCsv(
          [
            "date",
            "branch",
            "name",
            "rating",
            "category",
            "message",
            "message_english",
            "contact",
            "language",
            "status",
            "staff",
          ],
          rows,
        ),
        "ratings.csv",
        "text/csv;charset=utf-8",
      );
    } catch {
      toast.error("Could not export ratings. Please try again.");
    } finally {
      setExporting(false);
    }
  }

  const sel = (k: keyof typeof f, label: string, opts: [string, string][]) => (
    <div className="min-w-0 flex-1 basis-32">
      <label className="label-gold" htmlFor={`fb-${k}`}>
        {label}
      </label>
      <select
        id={`fb-${k}`}
        className="field"
        value={f[k]}
        onChange={(e) => {
          setF({ ...f, [k]: e.target.value });
          setPage(0);
        }}
      >
        <option value="">All</option>
        {opts.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="flex flex-col gap-4">
      <FallbackRecipient />
      <div className="flex flex-wrap gap-3">
        {sel(
          "branch",
          "Branch",
          (branches ?? []).map((b) => [b.id, b.name]),
        )}
        {sel(
          "rating",
          "Rating",
          ["1", "2", "3", "4", "5"].map((r) => [r, `${r} ★`]),
        )}
        {sel(
          "status",
          "Status",
          STATUSES.map((s) => [s, s]),
        )}
        {sel(
          "language",
          "Language",
          LOCALES.map((l) => [l.code, l.nativeName]),
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          className="btn-gold btn-gold-sm w-auto"
          onClick={exportCsv}
          disabled={!data?.length || exporting}
        >
          Export CSV
        </button>
        <button className="btn-gold btn-gold-sm w-auto" onClick={() => purge.mutate(undefined)}>
          Purge data older than 12 months
        </button>
      </div>
      {isLoading && <div className="panel h-40 animate-pulse" />}
      <Pagination page={page} hasNext={(data?.length ?? 0) > PAGE_SIZE} onChange={setPage} />
      {data?.length === 0 && (
        <p className="panel text-center text-muted-foreground">No ratings yet.</p>
      )}
      <ul className="flex flex-col gap-3">
        {data?.slice(0, PAGE_SIZE).map((r) => (
          <li key={r.id} className={`panel ${r.status === "new" ? "border-gold" : ""}`}>
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="text-gold">
                {"★".repeat(r.rating)}
                <span className="text-muted-foreground">{"★".repeat(5 - r.rating)}</span> ·{" "}
                {r.category}
              </span>
              <span className="text-muted-foreground">
                {fmt.format(new Date(r.created_at))} · {branchName(r.branch_id)} · Reply in:{" "}
                <strong>{LOCALES.find((l) => l.code === r.language)?.nativeName}</strong>
              </span>
            </div>
            <p className="mt-2 whitespace-pre-wrap break-words" lang={r.language} dir="auto">
              {r.message}
            </p>
            <TranslatedMessage id={r.id} language={r.language} messageEn={r.message_en} />
            {(r.sender_name || r.contact || r.staff?.name) && (
              <p className="mt-2 text-sm text-muted-foreground">
                {r.sender_name && <>From: {r.sender_name} </>}
                {r.contact && (
                  <>
                    Contact: <bdi dir="ltr">{r.contact}</bdi>{" "}
                  </>
                )}
                {r.staff?.name && <>· Staff: {r.staff.name}</>}
              </p>
            )}
            <ReplyDraft
              id={r.id}
              language={r.language}
              contact={r.contact}
              draft={r.reply_draft}
              status={r.reply_status as "none" | "draft" | "approved"}
            />
            <div className="mt-3 flex gap-2">
              {STATUSES.map((s) => (
                <button
                  key={s}
                  className={`btn-gold btn-gold-sm w-auto ${r.status === s ? "bg-gold text-primary-foreground" : ""}`}
                  onClick={() => setStatus.mutate({ id: r.id, status: s })}
                >
                  {s}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
