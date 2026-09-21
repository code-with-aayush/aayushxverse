"use client";

import { useState } from "react";
import { Check, Copy, X } from "lucide-react";

type CopyState = "idle" | "copied" | "failed";

/**
 * Fenced code block with a copy-to-clipboard control.
 *
 * Content pages are mostly setup guides and commands, so copying is the primary
 * action a reader takes. The clipboard API is unavailable on insecure origins and
 * can be blocked by permissions policy, so the failure is surfaced instead of
 * leaving the button silently unresponsive.
 */
export function CodeBlock({ code, language }: { code: string; language?: string }) {
  const [state, setState] = useState<CopyState>("idle");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setState("copied");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2200);
  };

  const label =
    state === "copied" ? "Copied" : state === "failed" ? "Press Ctrl+C" : "Copy";

  return (
    <div className="ax-code-block">
      <div className="ax-code-block__bar">
        <span className="ax-code-block__lang">{language ?? "code"}</span>
        <button
          type="button"
          onClick={copy}
          className="ax-code-block__copy"
          data-state={state}
          aria-label={`${label} code block`}
        >
          {state === "copied" ? <Check size={13} /> : state === "failed" ? <X size={13} /> : <Copy size={13} />}
          {label}
        </button>
      </div>
      <pre>
        <code className={language ? `language-${language}` : undefined}>{code}</code>
      </pre>
    </div>
  );
}
