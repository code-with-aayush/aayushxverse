// d:/Freelance Projects/clg projects/catalog/src/app/signout/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LogOut, ArrowLeft, ShieldCheck, CheckCircle2 } from "lucide-react";
import { auth, signOut } from "@/lib/auth";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ScrollReveal } from "@/components/ScrollReveal";

export const metadata: Metadata = {
  title: "Sign Out | Aayushxverse",
  description: "Confirm signing out of your Aayushxverse account.",
  robots: { index: false, follow: false },
};

export default async function SignOutPage() {
  const session = await auth();
  const user = session?.user;
  const userInitial = user ? (user.name?.[0] ?? user.email?.[0] ?? "?").toUpperCase() : "?";

  return (
    <>
      <Header user={user ?? null} />
      <main id="main-content">
        <style>{`
          .ax-signout-wrap {
            min-height: calc(100vh - 160px);
            display: flex;
            align-items: center;
            justify-content: center;
            padding: clamp(48px, 8vw, 96px) 24px;
            position: relative;
            overflow: hidden;
          }

          .ax-signout-glow {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: min(650px, 90vw);
            height: 480px;
            background: radial-gradient(circle, rgba(147, 138, 135, 0.12) 0%, rgba(96, 94, 94, 0.04) 50%, transparent 70%);
            filter: blur(50px);
            pointer-events: none;
            z-index: 0;
          }

          .ax-signout-card {
            position: relative;
            z-index: 1;
            width: 100%;
            max-width: 480px;
            margin: 0 auto;
            border-radius: 24px;
            background: linear-gradient(180deg, rgba(25, 25, 26, 0.9) 0%, rgba(14, 14, 15, 0.97) 100%);
            border: 1px solid rgba(255, 255, 255, 0.08);
            backdrop-filter: blur(24px);
            -webkit-backdrop-filter: blur(24px);
            box-shadow: 0 28px 70px -15px rgba(0, 0, 0, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.1);
            padding: clamp(28px, 5vw, 40px);
            text-align: center;
          }

          .ax-signout-badge {
            display: inline-flex;
            align-items: center;
            gap: 7px;
            padding: 5px 12px;
            border-radius: 999px;
            background: rgba(255, 255, 255, 0.04);
            border: 1px solid rgba(255, 255, 255, 0.08);
            font-family: var(--mono);
            font-size: 11px;
            font-weight: 600;
            letter-spacing: 0.12em;
            text-transform: uppercase;
            color: var(--storm);
            margin-bottom: 20px;
          }

          .ax-signout-title {
            font-family: var(--display);
            font-size: clamp(1.8rem, 3vw, 2.3rem);
            font-weight: 700;
            letter-spacing: -0.035em;
            color: #ffffff;
            margin: 0 0 10px;
            line-height: 1.15;
          }

          .ax-signout-sub {
            font-size: 14.5px;
            color: var(--text-soft);
            line-height: 1.65;
            margin: 0 0 28px;
          }

          /* User Profile Preview Card */
          .ax-signout-user-card {
            display: flex;
            align-items: center;
            gap: 14px;
            padding: 14px 18px;
            border-radius: 14px;
            background: rgba(10, 10, 10, 0.5);
            border: 1px solid rgba(255, 255, 255, 0.06);
            margin-bottom: 28px;
            text-align: left;
          }

          .ax-signout-avatar {
            width: 44px;
            height: 44px;
            border-radius: 50%;
            overflow: hidden;
            background: rgba(147, 138, 135, 0.2);
            border: 1.5px solid rgba(255, 255, 255, 0.15);
            display: flex;
            align-items: center;
            justify-content: center;
            font-family: var(--display);
            font-weight: 700;
            font-size: 17px;
            color: #ffffff;
            flex-shrink: 0;
          }

          .ax-signout-user-info {
            flex: 1;
            min-width: 0;
          }

          .ax-signout-user-name {
            font-size: 14.5px;
            font-weight: 650;
            color: #ffffff;
            margin: 0;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }

          .ax-signout-user-email {
            font-family: var(--mono);
            font-size: 11.5px;
            color: var(--text-mute);
            margin: 2px 0 0;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }

          .ax-signout-status-dot {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background: #22c55e;
            box-shadow: 0 0 8px #22c55e;
            flex-shrink: 0;
          }

          /* Buttons */
          .ax-signout-actions {
            display: flex;
            flex-direction: column;
            gap: 12px;
          }

          .ax-btn-signout {
            width: 100%;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 9px;
            padding: 14px 24px;
            border-radius: 12px;
            background: #ef4444;
            color: #ffffff;
            font-family: var(--sans);
            font-size: 14.5px;
            font-weight: 650;
            border: 1px solid rgba(255, 255, 255, 0.15);
            cursor: pointer;
            box-shadow: 0 4px 16px rgba(239, 68, 68, 0.25);
            transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
          }

          .ax-btn-signout:hover {
            background: #dc2626;
            transform: translateY(-1px);
            box-shadow: 0 8px 22px rgba(239, 68, 68, 0.35);
          }

          .ax-btn-cancel {
            width: 100%;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            padding: 13px 24px;
            border-radius: 12px;
            background: rgba(255, 255, 255, 0.04);
            color: var(--text);
            font-family: var(--sans);
            font-size: 14px;
            font-weight: 550;
            text-decoration: none;
            border: 1px solid rgba(255, 255, 255, 0.08);
            transition: all 0.2s ease;
          }

          .ax-btn-cancel:hover {
            background: rgba(255, 255, 255, 0.08);
            border-color: rgba(255, 255, 255, 0.18);
            color: #ffffff;
            transform: translateY(-1px);
          }

          .ax-signout-guarantee {
            margin-top: 24px;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 7px;
            font-size: 12px;
            color: var(--text-mute);
          }

          /* Light Theme */
          html.light .ax-signout-card {
            background: #ffffff;
            border: 1px solid var(--line);
            box-shadow: 0 20px 50px -15px rgba(43, 34, 29, 0.1);
          }

          html.light .ax-signout-title {
            color: var(--text);
          }

          html.light .ax-signout-user-card {
            background: var(--card-soft);
            border-color: var(--line);
          }

          html.light .ax-signout-user-name {
            color: var(--text);
          }

          html.light .ax-btn-signout:not([style*="background: #ef4444"]) {
            background: #1d1a18 !important;
            color: #ffffff !important;
            border-color: #1d1a18 !important;
          }

          html.light .ax-btn-cancel {
            background: #ffffff;
            border-color: var(--line);
            color: var(--text);
          }

          html.light .ax-btn-cancel:hover {
            background: var(--card-soft);
            border-color: var(--line-2);
          }
        `}</style>

        <div className="ax-signout-wrap">
          <div className="ax-signout-glow" aria-hidden="true" />
          <ScrollReveal animation="fade-up">
            <div className="ax-signout-card">
              <div className="ax-signout-badge">
                <ShieldCheck size={13} aria-hidden="true" />
                SESSION MANAGEMENT
              </div>

              <h1 className="ax-signout-title">
                {user ? "Ready to sign out?" : "You are signed out"}
              </h1>
              <p className="ax-signout-sub">
                {user
                  ? "Signing out will end your session on this device. Your booked project codebases, download links, and semester notes remain safely attached to your account."
                  : "No active session was found on this device. You can sign in anytime with Google to access your dashboard and resources."}
              </p>

              {/* User preview */}
              {user && (
                <div className="ax-signout-user-card">
                  <div className="ax-signout-avatar">
                    {user.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={user.image}
                        alt=""
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    ) : (
                      userInitial
                    )}
                  </div>
                  <div className="ax-signout-user-info">
                    <p className="ax-signout-user-name">{user.name || "Aayushxverse Member"}</p>
                    <p className="ax-signout-user-email">{user.email}</p>
                  </div>
                  <div
                    className="ax-signout-status-dot"
                    title="Currently active session"
                    aria-hidden="true"
                  />
                </div>
              )}

              {/* Sign out actions */}
              <div className="ax-signout-actions">
                {user ? (
                  <>
                    <form
                      action={async () => {
                        "use server";
                        await signOut({ redirectTo: "/" });
                      }}
                    >
                      <button type="submit" className="ax-btn-signout">
                        <LogOut size={16} aria-hidden="true" />
                        <span>Sign Out</span>
                      </button>
                    </form>

                    <Link href="/dashboard" className="ax-btn-cancel">
                      <ArrowLeft size={15} aria-hidden="true" />
                      <span>Stay Signed In</span>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      className="ax-btn-signout"
                      style={{ background: "#E8E4E2", color: "#0A0A0A", textDecoration: "none" }}
                    >
                      <span>Sign In with Google</span>
                    </Link>
                    <Link href="/" className="ax-btn-cancel">
                      <ArrowLeft size={15} aria-hidden="true" />
                      <span>Return to Home</span>
                    </Link>
                  </>
                )}
              </div>

              <div className="ax-signout-guarantee">
                <CheckCircle2 size={13} className="text-storm" aria-hidden="true" />
                <span>You can sign back in anytime via Google SSO</span>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </main>
      <Footer />
    </>
  );
}
