// d:/Freelance Projects/clg projects/catalog/src/app/login/AuthForm.tsx
"use client";

import Link from "next/link";
import { useFormStatus } from "react-dom";
import {
  ArrowRight,
  CheckCircle2,
  Lock,
  ShieldCheck,
  Zap,
  Loader2,
  Sparkles,
} from "lucide-react";

interface AuthFormProps {
  callbackUrl?: string;
  displayError?: string;
  onGoogleSignIn: (formData?: FormData) => Promise<void>;
}

function GoogleSubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      className="ax-google-btn"
      disabled={pending}
      aria-label="Log in with Google"
    >
      {pending ? (
        <>
          <Loader2 size={18} className="animate-spin" aria-hidden="true" />
          <span>Connecting to Google...</span>
        </>
      ) : (
        <>
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          <span>Log in with Google</span>
          <ArrowRight size={16} className="ax-google-arrow" aria-hidden="true" />
        </>
      )}
    </button>
  );
}

export function AuthForm({
  displayError,
  onGoogleSignIn,
}: AuthFormProps) {
  return (
    <div className="ax-auth-form-wrap">
      <style>{`
        .ax-auth-form-wrap {
          width: 100%;
          max-width: 440px;
          margin: 0 auto;
        }

        /* Top Eyebrow Tag */
        .ax-auth-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 5px 12px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.09);
          font-family: var(--mono);
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--storm);
          margin-bottom: 20px;
        }

        /* Heading & Subhead */
        .ax-auth-header {
          margin-bottom: 30px;
        }

        .ax-auth-title {
          font-family: var(--display);
          font-size: clamp(2.4rem, 4vw, 3.2rem);
          font-weight: 750;
          letter-spacing: -0.04em;
          color: #ffffff;
          line-height: 1.06;
          margin: 0 0 12px;
        }

        .ax-auth-subtitle {
          font-size: 15px;
          color: var(--text-soft);
          line-height: 1.65;
          margin: 0;
        }

        /* Google SSO Action Button */
        .ax-google-btn {
          width: 100%;
          height: 52px;
          border-radius: 14px;
          background: #ffffff;
          color: #111827;
          border: 1px solid #ffffff;
          font-family: var(--sans);
          font-size: 14.5px;
          font-weight: 650;
          letter-spacing: -0.01em;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          cursor: pointer;
          box-shadow: 0 4px 18px rgba(255, 255, 255, 0.12), 0 2px 6px rgba(0, 0, 0, 0.4);
          transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .ax-google-btn:hover:not(:disabled) {
          background: #f3f4f6;
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(255, 255, 255, 0.22);
        }

        .ax-google-btn:hover .ax-google-arrow {
          transform: translateX(3px);
        }

        .ax-google-arrow {
          color: #6b7280;
          transition: transform 0.2s ease;
        }

        .ax-google-btn:disabled {
          opacity: 0.75;
          cursor: not-allowed;
        }

        /* Inset Info / Benefits Box (100% Genuine) */
        .ax-auth-features-box {
          margin-top: 28px;
          padding: 22px;
          border-radius: 16px;
          background: rgba(10, 10, 10, 0.45);
          border: 1px solid rgba(255, 255, 255, 0.06);
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .ax-auth-feature-item {
          display: flex;
          align-items: flex-start;
          gap: 12px;
        }

        .ax-auth-feature-icon {
          width: 30px;
          height: 30px;
          border-radius: 8px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.08);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--storm);
          flex-shrink: 0;
          margin-top: 1px;
        }

        .ax-auth-feature-title {
          font-size: 13.5px;
          font-weight: 650;
          color: #ffffff;
          margin: 0 0 3px;
        }

        .ax-auth-feature-desc {
          font-size: 12.5px;
          color: var(--text-soft);
          line-height: 1.5;
          margin: 0;
        }

        /* Terms & Privacy Notice */
        .ax-auth-terms-text {
          margin-top: 24px;
          font-size: 12px;
          color: var(--text-mute);
          line-height: 1.6;
          text-align: center;
        }

        .ax-auth-terms-text a {
          color: #ffffff;
          text-decoration: underline;
          text-underline-offset: 3px;
        }

        .ax-auth-terms-text a:hover {
          color: var(--storm);
        }

        /* Error Banner */
        .ax-auth-error {
          padding: 12px 16px;
          border-radius: 10px;
          background: rgba(239, 68, 68, 0.12);
          border: 1px solid rgba(239, 68, 68, 0.35);
          color: #fca5a5;
          font-size: 13px;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        /* ── Light Theme Adaptations ── */
        html.light .ax-auth-eyebrow {
          background: rgba(98, 89, 84, 0.08);
          border-color: var(--line);
          color: var(--text-soft);
        }

        html.light .ax-auth-title {
          color: var(--text);
        }

        html.light .ax-google-btn {
          background: #1d1a18;
          color: #ffffff;
          border-color: #1d1a18;
          box-shadow: 0 4px 14px rgba(29, 26, 24, 0.15);
        }

        html.light .ax-google-btn:hover:not(:disabled) {
          background: #000000;
          box-shadow: 0 8px 20px rgba(29, 26, 24, 0.25);
        }

        html.light .ax-google-arrow {
          color: #d1d5db;
        }

        html.light .ax-auth-features-box {
          background: var(--card-soft);
          border-color: var(--line);
        }

        html.light .ax-auth-feature-title {
          color: var(--text);
        }

        html.light .ax-auth-feature-icon {
          background: #ffffff;
          border-color: var(--line);
          color: var(--accent);
        }

        html.light .ax-auth-terms-text a {
          color: var(--text);
        }
      `}</style>

      {/* Eyebrow Tag */}
      <div className="ax-auth-eyebrow">
        <Sparkles size={12} aria-hidden="true" />
        LOGIN
      </div>

      {/* Heading & Subhead */}
      <div className="ax-auth-header">
        <h1 className="ax-auth-title">Welcome</h1>
        <p className="ax-auth-subtitle">
          Log in with your Google account to access your booked projects, downloads, and student dashboard.
        </p>
      </div>

      {/* Display Error if any */}
      {displayError && (
        <div className="ax-auth-error" role="alert">
          <Lock size={15} aria-hidden="true" />
          <span>{displayError}</span>
        </div>
      )}

      {/* Genuine Working Google Form Action */}
      <form action={onGoogleSignIn}>
        <GoogleSubmitButton />
      </form>

      {/* Genuine Features & Guarantees */}
      <div className="ax-auth-features-box">
        <div className="ax-auth-feature-item">
          <div className="ax-auth-feature-icon" aria-hidden="true">
            <ShieldCheck size={15} />
          </div>
          <div>
            <p className="ax-auth-feature-title">1-Click Secure Authentication</p>
            <p className="ax-auth-feature-desc">
              Authenticated directly via Google OAuth 2.0. No passwords to remember, store, or reset.
            </p>
          </div>
        </div>

        <div className="ax-auth-feature-item">
          <div className="ax-auth-feature-icon" aria-hidden="true">
            <Zap size={15} />
          </div>
          <div>
            <p className="ax-auth-feature-title">Instant Cart &amp; Booking Sync</p>
            <p className="ax-auth-feature-desc">
              Your project downloads, license keys, and booking statuses sync immediately to your Google profile.
            </p>
          </div>
        </div>

        <div className="ax-auth-feature-item">
          <div className="ax-auth-feature-icon" aria-hidden="true">
            <CheckCircle2 size={15} />
          </div>
          <div>
            <p className="ax-auth-feature-title">Zero Spam Guarantee</p>
            <p className="ax-auth-feature-desc">
              We only request your verified email and public profile. We never send unsolicited emails.
            </p>
          </div>
        </div>
      </div>

      {/* Terms & Privacy */}
      <p className="ax-auth-terms-text">
        By logging in, you agree to our <Link href="/faq">Terms of Service</Link> and{" "}
        <Link href="/faq">Privacy Policy</Link>. Authentication is secured via Google OAuth.
      </p>
    </div>
  );
}
