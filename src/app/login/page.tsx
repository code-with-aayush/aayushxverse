// d:/Freelance Projects/clg projects/catalog/src/app/login/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, Code2, Sparkles } from "lucide-react";
import { auth, signIn } from "@/lib/auth";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { getClientIp, rateLimit } from "@/lib/ratelimit";
import { stripHtml } from "@/lib/security";
import { AuthForm } from "./AuthForm";

export const metadata: Metadata = {
  title: "Login | Aayushxverse",
  description: "Log in with Google to access your verified project codebases, guides, and student dashboard.",
  robots: { index: false, follow: false },
};

const ERROR_MESSAGES: Record<string, string> = {
  OAuthSignin: "Failed to start sign-in process. Please try again.",
  OAuthCallback: "Could not complete sign-in from Google. Try again.",
  OAuthCreateAccount: "Could not create user account. Please contact support.",
  OAuthAccountNotLinked: "This email is already linked to another login method.",
  SessionRequired: "Please log in to access that page.",
  default: "An unexpected authentication error occurred.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; error?: string; err?: string }>;
}) {
  const session = await auth();
  const { callbackUrl, error: rawError, err: rawErr } = await searchParams;

  if (session?.user) {
    redirect(callbackUrl ?? "/dashboard");
  }

  const errorParam = rawError || rawErr;
  const errorKey = errorParam ? stripHtml(errorParam).slice(0, 100) : undefined;
  const displayError = errorKey ? (ERROR_MESSAGES[errorKey] ?? errorKey) : undefined;

  async function handleGoogleSignIn() {
    "use server";
    const ip = await getClientIp();
    const limitRes = await rateLimit(ip, 10, 900, "auth");
    if (!limitRes.success) {
      redirect(
        `/login?callbackUrl=${encodeURIComponent(callbackUrl ?? "/dashboard")}&err=Too+many+login+attempts.+Please+try+again+later.`
      );
    }
    await signIn("google", { redirectTo: callbackUrl ?? "/dashboard" });
  }

  return (
    <>
      <Header user={null} />
      <main id="main-content">
        <style>{`
          .ax-auth-page {
            min-height: calc(100vh - 140px);
            display: flex;
            align-items: center;
            justify-content: center;
            padding: clamp(32px, 5vw, 64px) 24px;
            position: relative;
            overflow: hidden;
          }

          .ax-auth-ambient-glow {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: min(1200px, 94vw);
            height: 600px;
            background: radial-gradient(circle, rgba(147, 138, 135, 0.1) 0%, rgba(96, 94, 94, 0.03) 50%, transparent 70%);
            filter: blur(60px);
            pointer-events: none;
            z-index: 0;
          }

          /* Main Split Showcase Container */
          .ax-auth-split-container {
            position: relative;
            z-index: 1;
            width: 100%;
            max-width: 1100px;
            margin: 0 auto;
            border-radius: 28px;
            background: linear-gradient(180deg, rgba(25, 25, 26, 0.92) 0%, rgba(14, 14, 15, 0.98) 100%);
            border: 1px solid rgba(255, 255, 255, 0.09);
            box-shadow: 0 32px 80px -20px rgba(0, 0, 0, 0.85), inset 0 1px 0 rgba(255, 255, 255, 0.1);
            backdrop-filter: blur(24px);
            -webkit-backdrop-filter: blur(24px);
            display: grid;
            grid-template-columns: 1.15fr 0.85fr;
            overflow: hidden;
          }

          /* Left Panel: Form */
          .ax-auth-left-panel {
            padding: clamp(32px, 5vw, 56px);
            display: flex;
            flex-direction: column;
            justify-content: center;
          }

          /* Right Panel: Atmospheric Canvas */
          .ax-auth-right-panel {
            position: relative;
            background: #080809;
            padding: clamp(36px, 5vw, 56px);
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            overflow: hidden;
            border-left: 1px solid rgba(255, 255, 255, 0.08);
          }

          /* Glowing Stippled Gradient Artwork matching Reference */
          .ax-auth-grainy-glow-1 {
            position: absolute;
            top: -60px;
            right: -80px;
            width: 440px;
            height: 440px;
            border-radius: 50%;
            background: radial-gradient(circle, rgba(249, 115, 22, 0.75) 0%, rgba(217, 119, 6, 0.4) 40%, transparent 70%);
            filter: blur(35px);
            pointer-events: none;
            opacity: 0.85;
          }

          .ax-auth-grainy-glow-2 {
            position: absolute;
            bottom: -80px;
            left: -60px;
            width: 380px;
            height: 380px;
            border-radius: 50%;
            background: radial-gradient(circle, rgba(234, 88, 12, 0.6) 0%, rgba(180, 83, 9, 0.25) 45%, transparent 70%);
            filter: blur(40px);
            pointer-events: none;
            opacity: 0.75;
          }

          /* SVG Noise Texture Overlay for authentic grainy print look */
          .ax-auth-noise-overlay {
            position: absolute;
            inset: 0;
            opacity: 0.22;
            pointer-events: none;
            background-image: radial-gradient(#ffffff 0.75px, transparent 0.75px), radial-gradient(#ffffff 0.75px, #080809 0.75px);
            background-size: 16px 16px;
            background-position: 0 0, 8px 8px;
          }

          /* Artwork Content */
          .ax-auth-artwork-content {
            position: relative;
            z-index: 2;
            margin-top: clamp(24px, 4vw, 48px);
          }

          .ax-auth-artwork-tag {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            padding: 5px 12px;
            border-radius: 999px;
            background: rgba(255, 255, 255, 0.08);
            border: 1px solid rgba(255, 255, 255, 0.15);
            font-family: var(--mono);
            font-size: 11px;
            font-weight: 600;
            letter-spacing: 0.1em;
            text-transform: uppercase;
            color: #ffffff;
            margin-bottom: 24px;
            backdrop-filter: blur(8px);
          }

          .ax-auth-artwork-heading {
            font-family: var(--display);
            font-size: clamp(2.4rem, 4.5vw, 4rem);
            font-weight: 750;
            line-height: 1.02;
            letter-spacing: -0.04em;
            color: #ffffff;
            margin: 0 0 20px;
            text-shadow: 0 2px 20px rgba(0, 0, 0, 0.6);
          }

          .ax-auth-artwork-heading span {
            display: block;
            color: rgba(255, 255, 255, 0.88);
          }

          .ax-auth-artwork-desc {
            font-size: 15px;
            color: rgba(255, 255, 255, 0.75);
            line-height: 1.65;
            max-width: 360px;
            margin: 0;
            text-shadow: 0 1px 4px rgba(0, 0, 0, 0.5);
          }

          /* Bottom Artwork Badge Button */
          .ax-auth-artwork-bottom {
            position: relative;
            z-index: 2;
            margin-top: clamp(40px, 6vw, 64px);
          }

          .ax-artwork-badge-btn {
            display: inline-flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            width: 100%;
            padding: 14px 20px;
            border-radius: 14px;
            background: rgba(10, 10, 10, 0.6);
            border: 1px solid rgba(255, 255, 255, 0.15);
            backdrop-filter: blur(16px);
            color: #ffffff;
            font-size: 13.5px;
            font-weight: 600;
            text-decoration: none;
            transition: all 0.22s ease;
          }

          .ax-artwork-badge-btn:hover {
            background: rgba(255, 255, 255, 0.12);
            border-color: rgba(255, 255, 255, 0.3);
            transform: translateY(-2px);
          }

          /* ── Responsive Queries ── */
          @media (max-width: 960px) {
            .ax-auth-split-container {
              grid-template-columns: 1fr;
              max-width: 520px;
            }
            .ax-auth-right-panel {
              display: none;
            }
            .ax-auth-left-panel {
              padding: clamp(28px, 6vw, 40px);
            }
          }

          /* ── Light Theme Adaptations ── */
          html.light .ax-auth-split-container {
            background: #ffffff;
            border: 1px solid var(--line);
            box-shadow: 0 24px 60px -15px rgba(43, 34, 29, 0.1);
          }

          html.light .ax-auth-right-panel {
            border-left: 1px solid var(--line);
          }
        `}</style>

        <div className="ax-auth-page">
          <div className="ax-auth-ambient-glow" aria-hidden="true" />
          <div className="ax-auth-split-container">
            {/* Left Panel: Auth Form Component */}
            <div className="ax-auth-left-panel">
              <AuthForm
                callbackUrl={callbackUrl}
                displayError={displayError}
                onGoogleSignIn={handleGoogleSignIn}
              />
            </div>

            {/* Right Panel: Atmospheric Artwork Matching Design Reference */}
            <div className="ax-auth-right-panel" aria-hidden="true">
              <div className="ax-auth-grainy-glow-1" />
              <div className="ax-auth-grainy-glow-2" />
              <div className="ax-auth-noise-overlay" />

              <div className="ax-auth-artwork-content">
                <div className="ax-auth-artwork-tag">
                  <Sparkles size={13} />
                  AAYUSHXVERSE PLATFORM
                </div>

                <h2 className="ax-auth-artwork-heading">
                  Think fast,
                  <span>Build faster</span>
                </h2>

                <p className="ax-auth-artwork-desc">
                  Production-grade full-stack architectures, transparent walkthroughs, and exam-tested guides
                  to take you from concept to deployment without shortcuts.
                </p>
              </div>

              <div className="ax-auth-artwork-bottom">
                <Link href="/projects" className="ax-artwork-badge-btn">
                  <span style={{ display: "flex", alignItems: "center", gap: "9px" }}>
                    <Code2 size={16} />
                    <span>Explore Verified Projects</span>
                  </span>
                  <ArrowUpRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
