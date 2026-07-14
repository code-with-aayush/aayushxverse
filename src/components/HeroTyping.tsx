// src/components/HeroTyping.tsx
"use client";

import { useEffect, useState } from "react";

const STRINGS = [
  "Data Structures & Algorithms",
  "Technical Interview Prep",
  "Placement Preparation ",
  "Core CS Subjects"
];

const TYPE_SPEED_MS = 60;
const DELETE_SPEED_MS = 30;
const PAUSE_AFTER_TYPE_MS = 2200;

type Phase = "typing" | "pausing" | "deleting";

export function HeroTyping() {
  const [text, setText] = useState("");
  const [stringIndex, setStringIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("typing");

  useEffect(() => {
    const currentFullString = STRINGS[stringIndex];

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
    <span id="type">
      {text}
      <span className="type-cursor" aria-hidden="true" />
    </span>
  );
}
