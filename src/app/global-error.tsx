"use client";

import Link from "next/link";

// Root-level error boundary. Renders WITHOUT the root layout - so it has to
// ship its own <html> and <body>. Kept dependency-free on purpose: if the root
// layout itself threw, this is the last thing standing between the user and
// a white screen.

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          background: "#0A0A0A",
          color: "#E8E4E2",
          fontFamily:
            "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "48px 24px",
        }}
      >
        <div style={{ maxWidth: "520px", width: "100%", textAlign: "center" }}>
          <p
            style={{
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#938A87",
              margin: "0 0 14px",
              fontFamily: "ui-monospace, monospace",
            }}
          >
            Critical error
          </p>
          <h1
            style={{
              fontSize: "clamp(2rem, 4.5vw, 2.75rem)",
              fontWeight: 650,
              letterSpacing: "-0.04em",
              lineHeight: 1.1,
              margin: "0 0 16px",
              color: "#E8E4E2",
            }}
          >
            The app failed to load.
          </h1>
          <p
            style={{
              color: "#938A87",
              fontSize: "15.5px",
              lineHeight: 1.65,
              margin: "0 auto 32px",
              maxWidth: "440px",
            }}
          >
            Something on our end broke hard enough that the page couldn&apos;t render. Reload to try again - your data is safe.
          </p>
          {error.digest ? (
            <p
              style={{
                fontSize: "12px",
                color: "#605E5E",
                margin: "0 auto 28px",
                padding: "8px 14px",
                background: "#19191A",
                border: "1px solid #363636",
                borderRadius: "8px",
                display: "inline-block",
                fontFamily: "ui-monospace, monospace",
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
              style={{
                background: "#E8E4E2",
                color: "#0A0A0A",
                border: "none",
                padding: "12px 24px",
                borderRadius: "12px",
                fontWeight: 700,
                fontSize: "14px",
                cursor: "pointer",
                boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
              }}
            >
              Try again
            </button>
            <Link
              href="/"
              style={{
                background: "#19191A",
                color: "#E8E4E2",
                border: "1px solid #363636",
                padding: "12px 24px",
                borderRadius: "12px",
                fontWeight: 700,
                fontSize: "14px",
                textDecoration: "none",
                display: "inline-block",
              }}
            >
              Reload home
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}
