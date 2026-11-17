// src/components/SpeechBubble.jsx
import { motion } from "motion/react";
import { useReducedMotion } from "../hooks/useReducedMotion";

export function SpeechBubble({
  children,
  pulse = false,
  tail = "bottom", // "bottom" | "bottom-left" | "none"
  className = "",
  style = {},
  ...props
}) {
  const reducedMotion = useReducedMotion();

  const bubbleVariants = {
    initial: { opacity: 0, scale: 0.9, y: 4 },
    animate: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: { duration: 0.3, ease: "easeOut" },
    },
    exit: { opacity: 0, scale: 0.9, transition: { duration: 0.2 } },
  };

  const pulseAnimation = pulse && !reducedMotion
    ? {
        scale: [1, 1.05, 1],
        transition: { repeat: Infinity, duration: 1.8, ease: "easeInOut" },
      }
    : undefined;

  return (
    <motion.div
      variants={bubbleVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className={className}
      style={{
        position: "relative",
        display: "inline-block",
        backgroundColor: "#FFFFFF",
        border: "1.5px solid var(--beige)",
        borderRadius: "var(--radius-md)",
        padding: "var(--space-2) var(--space-4)",
        boxShadow: "var(--shadow-soft)",
        color: "var(--brown)",
        fontSize: "15px",
        lineHeight: 1.4,
        textAlign: "center",
        maxWidth: "280px",
        ...style,
      }}
      {...props}
    >
      <motion.div animate={pulseAnimation}>
        {children}
      </motion.div>

      {/* Bubble Tail */}
      {tail !== "none" && (
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            bottom: "-7px",
            left: tail === "bottom-left" ? "25%" : "50%",
            transform: "translateX(-50%) rotate(45deg)",
            width: "12px",
            height: "12px",
            backgroundColor: "#FFFFFF",
            borderRight: "1.5px solid var(--beige)",
            borderBottom: "1.5px solid var(--beige)",
          }}
        />
      )}
    </motion.div>
  );
}

