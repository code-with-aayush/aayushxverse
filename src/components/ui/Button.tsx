"use client";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type HTMLMotionProps,
} from "motion/react";
import {
  forwardRef,
  type PointerEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const EASE_OUT = [0.16, 1, 0.3, 1] as const;
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;
export const EASE_DRAWER = [0.32, 0.72, 0, 1] as const;

export const EASE_OUT_CSS = "cubic-bezier(0.16, 1, 0.3, 1)";

export const SPRING_PRESS = {
  type: "spring",
  stiffness: 500,
  damping: 30,
  mass: 0.6,
} as const;

export const SPRING_SWAP = {
  type: "spring",
  stiffness: 460,
  damping: 30,
  mass: 0.55,
} as const;

export const SPRING_PANEL = {
  type: "spring",
  stiffness: 420,
  damping: 40,
  mass: 0.5,
} as const;

export const SPRING_LAYOUT = {
  type: "spring",
  stiffness: 360,
  damping: 32,
  mass: 0.6,
} as const;

export const SPRING_MOUSE = {
  stiffness: 200,
  damping: 15,
  mass: 0.3,
} as const;

export function useHoverCapable() {
  const [canHover, setCanHover] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;

    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setCanHover(mq.matches);

    update();
    mq.addEventListener?.("change", update);

    return () => mq.removeEventListener?.("change", update);
  }, []);

  return canHover;
}

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type ButtonVariant = "primary" | "secondary" | "ghost" | "outline";
export type ButtonSize = "sm" | "md" | "lg" | "icon";

export interface ButtonProps
  extends Omit<HTMLMotionProps<"button">, "children" | "onPointerDown"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  pressScale?: number;
  ripple?: boolean;
  children?: ReactNode;
  href?: string;
  onPointerDown?: (event: PointerEvent<HTMLElement>) => void;
}

type Ripple = {
  id: number;
  x: number;
  y: number;
  size: number;
};

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  // Primary: Warm gradient background with deep dark text and a subtle glow shadow
  primary: "bg-gradient-to-r from-storm to-rhine text-angst hover:shadow-xl hover:shadow-storm/15 shadow-[0_4px_20px_rgba(147,138,135,0.15)]",

  // Secondary: Transparent with thin dgrey border, muted text, hover brightens
  secondary: "border border-dgrey bg-transparent text-rhine hover:border-rhine hover:text-white",

  ghost: "text-rhine hover:text-white hover:bg-theend",
  outline: "border border-dgrey bg-transparent text-rhine hover:border-rhine hover:text-white hover:bg-theend",
};

const SIZE_CLASS: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-xs gap-1.5 rounded-lg",
  md: "h-11 px-5 text-sm gap-2 rounded-xl",

  // Large: Height 50px, horizontal padding 38px, 14px border radius, text-sm
  lg: "h-[45px] px-[35px] text-sm font-semibold gap-2.5 rounded-[14px]",

  icon: "h-9 w-9 rounded-lg",
};

const MotionLink = motion.create(Link);

export const Button = forwardRef<HTMLElement, ButtonProps>(
  function Button(
    {
      variant = "primary",
      size = "md",
      pressScale = 0.93,
      ripple = true,
      className,
      children,
      onPointerDown,
      href,
      ...rest
    },
    ref,
  ) {
    const reduce = useReducedMotion();
    const canHover = useHoverCapable();
    const [ripples, setRipples] = useState<Ripple[]>([]);
    const nextId = useRef(0);

    const handlePointerDown = useCallback(
      (event: PointerEvent<HTMLElement>) => {
        if (ripple && !reduce) {
          const rect = event.currentTarget.getBoundingClientRect();
          const size = Math.max(rect.width, rect.height) * 2;

          setRipples((prev) => [
            ...prev,
            {
              id: nextId.current++,
              x: event.clientX - rect.left,
              y: event.clientY - rect.top,
              size,
            },
          ]);
        }

        onPointerDown?.(event);
      },
      [ripple, reduce, onPointerDown],
    );

    const commonProps = {
      whileTap: reduce ? undefined : { scale: pressScale },
      whileHover: reduce || !canHover ? undefined : { scale: 1.02 },
      transition: SPRING_PRESS,
      onPointerDown: handlePointerDown,
      className: cn(
        "inline-flex items-center justify-center font-semibold select-none cursor-pointer text-decoration-none",
        "transition-colors duration-200",
        "disabled:pointer-events-none disabled:opacity-50",
        ripple && "relative overflow-hidden",
        VARIANT_CLASS[variant],
        SIZE_CLASS[size],
        className,
      ),
      ...rest,
    };

    const rippleOverlay = ripple && !reduce ? (
      <span className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
        <AnimatePresence>
          {ripples.map((r) => (
            <motion.span
              key={r.id}
              className="absolute rounded-full bg-current opacity-20"
              style={{
                left: r.x,
                top: r.y,
                width: r.size,
                height: r.size,
                x: "-50%",
                y: "-50%",
              }}
              initial={{ scale: 0, opacity: 0.25 }}
              animate={{ scale: 1, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.0, ease: EASE_OUT }}
              onAnimationComplete={() =>
                setRipples((prev) => prev.filter((x) => x.id !== r.id))
              }
            />
          ))}
        </AnimatePresence>
      </span>
    ) : null;

    if (href) {
      const isExternal = href.startsWith("http");
      if (isExternal) {
        return (
          <motion.a
            ref={ref as React.Ref<HTMLAnchorElement>}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            {...(commonProps as HTMLMotionProps<"a">)}
          >
            {rippleOverlay}
            {children}
          </motion.a>
        );
      }
      return (
        <MotionLink
          ref={ref as React.Ref<HTMLAnchorElement>}
          href={href}
          {...(commonProps as unknown as React.ComponentProps<typeof MotionLink>)}
        >
          {rippleOverlay}
          {children}
        </MotionLink>
      );
    }

    return (
      <motion.button
        ref={ref as React.Ref<HTMLButtonElement>}
        type="button"
        {...(commonProps as HTMLMotionProps<"button">)}
      >
        {rippleOverlay}
        {children}
      </motion.button>
    );
  },
);
