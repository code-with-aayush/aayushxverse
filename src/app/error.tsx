"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the digest so the server-side stack trace can be located in Vercel logs.
    // The full error object is intentionally not sent anywhere - only the digest id.
    console.error("[app-error]", {
      message: error.message,
      digest: error.digest,
      stack: error.stack,
    });
  }, [error]);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        padding: "48px 24px",
        background: "var(--surface)",
        color: "var(--text)",
        fontFamily: "var(--sans)",
      }}
    >
      <div style={{ maxWidth: "560px", width: "100%", textAlign: "center" }}>
        <p
          className="ax-kicker"
          style={{ justifyContent: "center", marginBottom: "14px" }}
        >
          Something broke
        </p>
        <h1
          style={{
            fontFamily: "var(--display)",
            fontSize: "clamp(2.2rem, 4.8vw, 3.2rem)",
            fontWeight: 650,
            letterSpacing: "-0.04em",
            lineHeight: 1.1,
            margin: "0 0 16px",
            color: "var(--text)",
          }}
        >
          We hit an unexpected <span>error.</span>
        </h1>
        <p
          style={{
            color: "var(--text-soft)",
            fontSize: "16px",
            lineHeight: 1.65,
            margin: "0 auto 32px",
            maxWidth: "480px",
          }}
        >
          The error has been logged. You can retry the action, or return to the homepage. If this keeps happening, feel free to reach out.
        </p>
        {error.digest ? (
          <p
            style={{
              fontFamily: "var(--mono)",
              fontSize: "12px",
              color: "var(--text-mute)",
              margin: "0 auto 28px",
              padding: "8px 14px",
              background: "var(--card-soft)",
              border: "1px solid var(--line)",
              borderRadius: "8px",
              display: "inline-block",
              wordBreak: "break-all",
            }}
          >
            ref: {error.digest}
          </p>
        ) : null}
        <div
          style={{
            display: "flex",
            gap: "12px",
            justifyContent: "center",
            flexWrap: "wrap",
          }}
        >
          <button
            type="button"
            onClick={reset}
            className="ax-button ax-button--primary"
            style={{ cursor: "pointer" }}
          >
            Try again
          </button>
          <Link href="/" className="ax-button ax-button--secondary">
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
