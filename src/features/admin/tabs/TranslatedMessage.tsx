import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { translateFeedback } from "../translate.functions";

/** Shows the English translation under a non-English rating; translates automatically once and caches it. */
export function TranslatedMessage({
  id,
  language,
  messageEn,
}: {
  id: string;
  language: string;
  messageEn: string | null;
}) {
  const translate = useServerFn(translateFeedback);
  const [text, setText] = useState(messageEn);
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");

  const run = () => {
    setState("loading");
    translate({ data: { id } })
      .then((r) => {
        setText(r.messageEn);
        setState("idle");
      })
      .catch(() => setState("error"));
  };

  useEffect(() => {
    if (language !== "en" && !messageEn) run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (language === "en") return null;
  return (
    <div className="mt-2 border-l-2 border-gold/60 pl-3 text-sm">
      <span className="label-gold">English translation</span>
      {text ? (
        <p className="whitespace-pre-wrap break-words text-muted-foreground" lang="en">
          {text}
        </p>
      ) : state === "loading" ? (
        <p className="animate-pulse text-muted-foreground">Translating…</p>
      ) : state === "error" ? (
        <p className="text-muted-foreground">
          Couldn't translate.{" "}
          <button className="text-gold underline" onClick={run}>
            Try again
          </button>
        </p>
      ) : null}
    </div>
  );
}
