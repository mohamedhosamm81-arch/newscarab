import { createFileRoute } from "@tanstack/react-router";
import { useAdminAuth } from "@/features/admin/useAdminAuth";
import { LoginForm, MfaChallenge } from "@/features/admin/LoginForm";
import { AdminPanel } from "@/features/admin/AdminPanel";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "New Scarab | Admin Inbox & Management" },
      { name: "description", content: "Secure New Scarab team management and ratings inbox." },
      { property: "og:title", content: "New Scarab | Admin Inbox & Management" },
      {
        property: "og:description",
        content: "Secure New Scarab team management and ratings inbox.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminHome,
});

function AdminHome() {
  const { state, signOut } = useAdminAuth();
  if (state.status === "loading")
    return <div className="panel mx-auto h-64 max-w-md animate-pulse" aria-busy="true" />;
  if (state.status === "signed-out")
    return (
      <div className="mx-auto max-w-md">
        <LoginForm />
      </div>
    );
  if (state.status === "mfa-required")
    return (
      <div className="mx-auto max-w-md">
        <MfaChallenge onSignOut={signOut} />
      </div>
    );
  if (state.status === "forbidden")
    return (
      <div className="panel mx-auto max-w-md text-center">
        <p>This account has no access.</p>
        <button className="btn-gold mt-4" onClick={signOut}>
          Sign out
        </button>
      </div>
    );
  return (
    <AdminPanel
      email={state.session.user.email ?? ""}
      mfaEnrolled={state.mfaEnrolled}
      onSignOut={signOut}
    />
  );
}
