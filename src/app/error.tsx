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
    // The full error object is intentionally not sent anywhere — only the digest id.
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
          className="eyebrow"
          style={{ marginBottom: "12px" }}
        >
          Something broke
        </p>
        <h1
          style={{
            fontFamily: "var(--display)",
            fontSize: "clamp(2rem, 4.5vw, 3rem)",
            fontWeight: 600,
            letterSpacing: "-0.03em",
            lineHeight: 1.1,
            margin: "0 0 16px",
          }}
        >
          We hit an unexpected error.
        </h1>
        <p
          style={{
            color: "var(--text-soft)",
            fontSize: "15.5px",
            lineHeight: 1.6,
            margin: "0 auto 32px",
            maxWidth: "480px",
          }}
        >
          The error has been logged. You can retry the action, or head back to the catalog. If this keeps happening, reach out and we&apos;ll get it sorted.
        </p>
        {error.digest ? (
          <p
            style={{
              fontFamily: "var(--mono)",
              fontSize: "12px",
              color: "var(--text-mute)",
              margin: "0 auto 28px",
              padding: "8px 12px",
              background: "var(--card-soft)",
              border: "1px solid var(--line)",
              borderRadius: "6px",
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
            className="btn-primary"
            style={{ marginTop: 0 }}
          >
            Try again
          </button>
          <Link href="/" className="btn-secondary" style={{ marginTop: 0 }}>
            Back to catalog
          </Link>
        </div>
      </div>
    </div>
  );
}
