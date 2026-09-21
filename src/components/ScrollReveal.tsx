"use client";

import { useEffect, useRef, type ReactNode } from "react";

interface ScrollRevealProps {
  children: ReactNode;
  /** Animation variant */
  animation?: "fade-up" | "fade-down" | "fade-left" | "fade-right" | "fade" | "scale" | "blur";
  /** Stagger delay in ms for sequential items */
  delay?: number;
  /** Duration override in ms */
  duration?: number;
  /** Viewport threshold 0-1 */
  threshold?: number;
  /** HTML element to render */
  as?: keyof HTMLElementTagNameMap;
  /** Extra class names */
  className?: string;
  /** Render as inline wrapper (span) */
  inline?: boolean;
}

/**
 * Lightweight scroll-triggered reveal wrapper.
 * Adds `.ax-revealed` class when element enters viewport, triggering CSS animations.
 * Respects `prefers-reduced-motion`.
 */
export function ScrollReveal({
  children,
  animation = "fade-up",
  delay = 0,
  duration,
  threshold = 0.15,
  as,
  className = "",
  inline = false,
}: ScrollRevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      el.classList.add("ax-revealed");
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("ax-revealed");
          observer.unobserve(el);
        }
      },
      { threshold, rootMargin: "0px 0px -40px 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  const Tag = (as ?? (inline ? "span" : "div")) as React.ElementType;

  const style: Record<string, string> = {};
  if (delay > 0) style["--ax-reveal-delay"] = `${delay}ms`;
  if (duration) style["--ax-reveal-duration"] = `${duration}ms`;

  return (
    <Tag
      ref={ref}
      className={`ax-reveal ax-reveal--${animation} ${className}`.trim()}
      style={Object.keys(style).length > 0 ? style : undefined}
    >
      {children}
    </Tag>
  );
}

/**
 * Batch wrapper that auto-staggers children with increasing delays.
 * Wrap a group of items and each direct child gets a sequential reveal.
 */
interface StaggerProps {
  children: ReactNode;
  /** Base animation for each child */
  animation?: ScrollRevealProps["animation"];
  /** Delay between each child in ms */
  interval?: number;
  /** Starting delay offset in ms */
  baseDelay?: number;
  /** Extra class names */
  className?: string;
}

export function RevealStagger({
  children,
  animation = "fade-up",
  interval = 100,
  baseDelay = 0,
  className = "",
}: StaggerProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = ref.current;
    if (!container) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const items = Array.from(container.children) as HTMLElement[];
    items.forEach((child, i) => {
      child.classList.add("ax-reveal", `ax-reveal--${animation}`);
      child.style.setProperty("--ax-reveal-delay", `${baseDelay + i * interval}ms`);
      if (prefersReduced) child.classList.add("ax-revealed");
    });

    if (prefersReduced) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          items.forEach((child) => child.classList.add("ax-revealed"));
          observer.unobserve(container);
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" },
    );

    observer.observe(container);
    return () => observer.disconnect();
  }, [animation, interval, baseDelay]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
