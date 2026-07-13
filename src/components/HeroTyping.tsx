"use client";

import { useEffect, useState } from "react";

const STRINGS = [
  "DSA.",
  "Technical Prep.",
  "Aptitude.",
];

// Speed values in ms. Constrained here so the typing cadence is easy to tune.
const TYPE_SPEED_MS = 80;
const DELETE_SPEED_MS = 40;
const PAUSE_AFTER_TYPE_MS = 2000;

type Phase = "typing" | "pausing" | "deleting";

export function HeroTyping() {
  const [text, setText] = useState("");
  const [stringIndex, setStringIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("typing");

  useEffect(() => {
    const currentFullString = STRINGS[stringIndex];

    // Pick the next delay + next setState based on the current phase.
    // setState calls live inside the setTimeout callback so the effect body itself
    // only schedules work — no cascading renders.
    let delay: number;
    let nextText: string | null = null;
    let nextPhase: Phase | null = null;
    let nextStringIndex: number | null = null;

    if (phase === "typing") {
      delay = TYPE_SPEED_MS;
      const next = currentFullString.substring(0, text.length + 1);
      if (next === currentFullString) {
        nextPhase = "pausing";
      } else {
        nextText = next;
      }
    } else if (phase === "pausing") {
      delay = PAUSE_AFTER_TYPE_MS;
      nextPhase = "deleting";
    } else {
      delay = DELETE_SPEED_MS;
      const next = currentFullString.substring(0, text.length - 1);
      if (next === "") {
        nextStringIndex = (stringIndex + 1) % STRINGS.length;
        nextPhase = "typing";
      } else {
        nextText = next;
      }
    }

    const timer = setTimeout(() => {
      if (nextText !== null) setText(nextText);
      if (nextPhase !== null) setPhase(nextPhase);
      if (nextStringIndex !== null) {
        setStringIndex(nextStringIndex);
        setText("");
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [text, phase, stringIndex]);

  return (
    <span style={{ position: "relative", display: "inline-block" }}>
      <span style={{ color: "var(--accent-glow)", background: "linear-gradient(135deg, #93C5FD 0%, #3B82F6 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
        {text}
      </span>
      <span
        style={{
          marginLeft: "2px",
          display: "inline-block",
          width: "3px",
          height: "1.1em",
          background: "var(--accent-2)",
          verticalAlign: "middle",
          animation: "blink 1s step-end infinite",
        }}
        aria-hidden="true"
      />
      <style jsx global>{`
        @keyframes blink {
          from, to { background-color: transparent }
          50% { background-color: var(--accent-2) }
        }
      `}</style>
    </span>
  );
}
