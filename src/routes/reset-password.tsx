import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PasswordChangeForm } from "@/features/admin/PasswordChangeForm";

export const Route = createFileRoute("/reset-password")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "New Scarab | Reset Admin Password" },
      {
        name: "description",
        content:
          "Secure password recovery and invitation acceptance for New Scarab administrators.",
      },
      { property: "og:title", content: "New Scarab | Reset Admin Password" },
      {
        property: "og:description",
        content:
          "Secure password recovery and invitation acceptance for New Scarab administrators.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const [ready, setReady] = useState(false);
  const [done, setDone] = useState(false);
  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const type = hash.get("type");
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (
        event === "PASSWORD_RECOVERY" ||
        ((type === "invite" || type === "recovery") && event === "SIGNED_IN")
      )
        setReady(true);
    });
    if (type === "invite" || type === "recovery")
      void supabase.auth.getUser().then(({ data }) => setReady(!!data.user));
    return () => data.subscription.unsubscribe();
  }, []);
  return (
    <main className="shimmer-bg min-h-dvh px-4 py-12">
      <div className="mx-auto max-w-md">
        {done ? (
          <p role="status" className="panel">
            Password changed. Sign in and complete authenticator verification.
          </p>
        ) : ready ? (
          <PasswordChangeForm
            recovery
            required
            onDone={() => {
              setDone(true);
              void supabase.auth.signOut();
            }}
          />
        ) : (
          <p role="status" className="panel">
            Open a valid password-reset or admin-invitation email link. If it has expired, request a
            new one.
          </p>
        )}
        <Link to="/admin" className="btn-gold mt-4">
          Back to admin sign in
        </Link>
      </div>
    </main>
  );
}
