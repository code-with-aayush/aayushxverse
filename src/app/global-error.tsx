"use client";

import Link from "next/link";

// Root-level error boundary. Renders WITHOUT the root layout — so it has to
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
          background: "#FAFAF7",
          color: "#18181B",
          fontFamily:
            "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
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
              fontSize: "12px",
              fontWeight: 500,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#1E40AF",
              margin: "0 0 12px",
            }}
          >
            Critical error
          </p>
          <h1
            style={{
              fontSize: "clamp(1.75rem, 4vw, 2.5rem)",
              fontWeight: 600,
              letterSpacing: "-0.025em",
              lineHeight: 1.15,
              margin: "0 0 16px",
            }}
          >
            The app failed to load.
          </h1>
          <p
            style={{
              color: "#52525B",
              fontSize: "15px",
              lineHeight: 1.6,
              margin: "0 auto 32px",
              maxWidth: "440px",
            }}
          >
            Something on our end broke hard enough that the page couldn&apos;t render. Reload to try again — your data is safe.
          </p>
          {error.digest ? (
            <p
              style={{
                fontSize: "12px",
                color: "#71717A",
                margin: "0 auto 24px",
                padding: "8px 12px",
                background: "#F4F4F2",
                border: "1px solid #E7E5E0",
                borderRadius: "6px",
                display: "inline-block",
                fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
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
                background: "#1E40AF",
                color: "#fff",
                border: "none",
                padding: "12px 22px",
                borderRadius: "10px",
                fontWeight: 600,
                fontSize: "15px",
                cursor: "pointer",
              }}
            >
              Try again
            </button>
            <Link
              href="/"
              style={{
                background: "transparent",
                color: "#18181B",
                border: "1px solid #D4D4D8",
                padding: "12px 22px",
                borderRadius: "10px",
                fontWeight: 600,
                fontSize: "15px",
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
