// src/components/CatCharacter.jsx
import { motion } from "motion/react";
import { useReducedMotion } from "../hooks/useReducedMotion";

const CAT_ASSETS = {
  sleeping: "/cats/sleeping.png",
  waking: "/cats/waking.png",
  idle: "/cats/idle.png",
  happy: "/cats/happy.png",
  peeking: "/cats/peeking.png",
};

export function CatCharacter({
  state = "idle", // "sleeping" | "waking" | "idle" | "happy"
  alt,
  onClick,
  size = 180,
  style = {},
  className = "",
  ...props
}) {
  const reducedMotion = useReducedMotion();
  const isClickable = Boolean(onClick);

  const src = CAT_ASSETS[state] || CAT_ASSETS.idle;

  // Gentle breathing idle animation for waking/idle/happy.
  // Uses translateY (compositor-only) — no layout triggered.
  const breatheAnimation =
    !reducedMotion && state !== "sleeping"
      ? {
          y: [0, -3, 0],
          transition: {
            repeat: Infinity,
            duration: 3.5,  // slightly slower = fewer frames computed per second
            ease: "easeInOut",
          },
        }
      : undefined;

  return (
    <motion.div
      onClick={onClick}
      role={isClickable ? "button" : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={
        isClickable
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: isClickable ? "pointer" : "default",
        userSelect: "none",
        touchAction: "manipulation",
        // Promote to GPU layer when breathing animation is active
        willChange: !reducedMotion && state !== "sleeping" ? "transform" : "auto",
        ...style,
      }}
      whileTap={isClickable && !reducedMotion ? { scale: 0.96 } : undefined}
      animate={breatheAnimation}
      className={className}
      {...props}
    >
      <img
        src={src}
        alt={alt}
        width={size}
        height={size}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          objectFit: "contain",
          display: "block",
        }}
        draggable={false}
      />
    </motion.div>
  );
}

