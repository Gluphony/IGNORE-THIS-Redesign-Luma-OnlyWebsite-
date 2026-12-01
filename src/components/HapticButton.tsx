import type { CSSProperties, MouseEvent, ReactNode } from "react";
import { motion, useAnimationControls } from "motion/react";

export type HapticPattern = "play" | "heart";

interface HapticButtonProps {
  pattern: HapticPattern;
  onClick?: (e: MouseEvent<HTMLButtonElement>) => void;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  disabled?: boolean;
  title?: string;
  "aria-label"?: string;
  "aria-pressed"?: boolean;
}

function triggerDeviceHaptic(pattern: HapticPattern) {
  if (typeof window === "undefined" || typeof navigator === "undefined") return;
  const isTouchDevice =
    window.matchMedia?.("(pointer: coarse)").matches ||
    "ontouchstart" in window ||
    navigator.maxTouchPoints > 0;
  if (!isTouchDevice || typeof navigator.vibrate !== "function") return;
  try {
    navigator.vibrate(pattern === "heart" ? [8, 16, 10] : [10]);
  } catch {
    // Ignore browsers blocking vibration API
  }
}

export function HapticButton({
  pattern,
  onClick,
  children,
  className = "",
  style,
  disabled = false,
  title,
  "aria-label": ariaLabel,
  "aria-pressed": ariaPressed,
}: HapticButtonProps) {
  const controls = useAnimationControls();

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    triggerDeviceHaptic(pattern);

    if (pattern === "heart") {
      void controls.start({
        scale: [0.85, 1.18, 0.94, 1.04, 1],
        y: [1.5, -1, 0.4, 0],
        x: [0, -1.2, 1.2, -0.6, 0.3, 0],
        transition: {
          duration: 0.28,
          times: [0, 0.3, 0.6, 0.84, 1],
          ease: "easeOut",
        },
      });
    } else {
      void controls.start({
        scale: [0.89, 1.05, 0.975, 1.01, 1],
        y: [1.8, -0.8, 0.4, 0],
        x: [0, -1, 1, -0.45, 0.25, 0],
        transition: {
          duration: 0.23,
          times: [0, 0.28, 0.58, 0.82, 1],
          ease: "easeOut",
        },
      });
    }

    onClick?.(e);
  };

  return (
    <motion.button
      type="button"
      disabled={disabled}
      animate={controls}
      whileTap={disabled ? undefined : { scale: pattern === "heart" ? 0.85 : 0.89, y: 1.5 }}
      onClick={handleClick}
      className={className}
      style={style}
      title={title}
      aria-label={ariaLabel}
      aria-pressed={ariaPressed}
    >
      {children}
    </motion.button>
  );
}
