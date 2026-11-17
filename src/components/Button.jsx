// src/components/Button.jsx
import { motion } from "motion/react";
import { useReducedMotion } from "../hooks/useReducedMotion";

export function Button({
  children,
  onClick,
  variant = "primary", // "primary" | "secondary" | "subtle"
  disabled = false,
  type = "button",
  className = "",
  style = {},
  ...props
}) {
  const reducedMotion = useReducedMotion();

  const baseStyle = {
    minHeight: "var(--tap-min)",
    minWidth: "var(--tap-min)",
    padding: "var(--space-3) var(--space-5)",
    borderRadius: "var(--radius-md)",
    fontSize: "16px",
    fontWeight: "600",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: disabled ? "not-allowed" : "pointer",
    transition: "background-color 0.2s ease, opacity 0.2s ease",
    border: "none",
    textDecoration: "none",
    opacity: disabled ? 0.6 : 1,
    width: "100%",
    maxWidth: "320px",
    marginInline: "auto",
    ...style,
  };

  const variantStyles = {
    primary: {
      backgroundColor: "var(--rose-strong)",
      color: "#FFFFFF",
      boxShadow: "var(--shadow-soft)",
    },
    secondary: {
      backgroundColor: "var(--beige)",
      color: "var(--brown)",
      border: "1.5px solid var(--rose-strong)",
    },
    subtle: {
      backgroundColor: "transparent",
      color: "var(--brown)",
      textDecoration: "underline",
      textUnderlineOffset: "4px",
    },
  };

  const finalStyle = {
    ...baseStyle,
    ...(variantStyles[variant] || variantStyles.primary),
  };

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={finalStyle}
      whileTap={!reducedMotion && !disabled ? { scale: 0.97 } : undefined}
      className={className}
      {...props}
    >
      {children}
    </motion.button>
  );
}

