import type { Metadata } from "next";
import { auth, signIn } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { getClientIp, rateLimit } from "@/lib/ratelimit";
import { stripHtml } from "@/lib/security";

export const metadata: Metadata = { title: "Sign in · DevProjects" };

const ERROR_MESSAGES: Record<string, string> = {
  OAuthSignin: "Failed to start sign-in process. Please try again.",
  OAuthCallback: "Could not complete sign-in from Google. Try again.",
  OAuthCreateAccount: "Could not create user account. Please contact support.",
  OAuthAccountNotLinked: "This email is already linked to another login method.",
  SessionRequired: "Please sign in to access that page.",
  default: "An unexpected authentication error occurred.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; error?: string; err?: string }>;
}) {
  const session = await auth();
  const { callbackUrl, error: rawError, err: rawErr } = await searchParams;
  if (session?.user) redirect(callbackUrl ?? "/dashboard");

  const errorParam = rawError || rawErr;
  const errorKey = errorParam ? stripHtml(errorParam).slice(0, 100) : undefined;
  const displayError = errorKey ? (ERROR_MESSAGES[errorKey] ?? errorKey) : undefined;

  return (
    <>
      <Header user={null} />
      <main style={{ minHeight: "calc(100vh - 200px)", display: "flex", alignItems: "center", padding: "64px 24px" }}>
        <div className="container--narrow" style={{ margin: "0 auto", maxWidth: "440px", width: "100%" }}>
          <div className="form-card" style={{ marginTop: 0 }}>
            <p className="eyebrow" style={{ marginBottom: "12px" }}>Sign in</p>
            <h1 style={{ fontFamily: "var(--display)", fontSize: "1.6rem", fontWeight: 600, letterSpacing: "-0.02em", marginBottom: "8px" }}>
              Welcome back
            </h1>
            <p style={{ color: "var(--text-soft)", fontSize: "14.5px", marginBottom: "28px" }}>
              Sign in to book projects, track your builds, and access your downloads.
            </p>

            {displayError && (
              <div className="alert alert-error" style={{ marginBottom: "20px" }}>
                {displayError}
              </div>
            )}

            <form
              action={async () => {
                "use server";
                const ip = await getClientIp();
                const limitRes = await rateLimit(ip, 10, 900, "auth");
                if (!limitRes.success) {
                  redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl ?? "/dashboard")}&err=Too+many+login+attempts.+Please+try+again+later.`);
                }
                await signIn("google", { redirectTo: callbackUrl ?? "/dashboard" });
              }}
            >
              <button type="submit" className="btn-primary" style={{ width: "100%", marginTop: 0, justifyContent: "center" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" style={{ marginRight: "8px" }}>
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                Continue with Google
              </button>
            </form>

            <p style={{ fontSize: "12.5px", color: "var(--text-mute)", marginTop: "20px", textAlign: "center", lineHeight: 1.5 }}>
              We only use your name, email, and profile picture. We never post on your behalf or read your email.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
