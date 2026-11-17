// src/components/screens/Scrapbook/NotePage.jsx
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { copy } from "../../../content";
import { useReducedMotion } from "../../../hooks/useReducedMotion";

export function NotePage({ page }) {
  const [isOpen, setIsOpen] = useState(false);
  const reducedMotion = useReducedMotion();

  const handleToggle = () => {
    setIsOpen((prev) => !prev);
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        minHeight: "360px",
        padding: "var(--space-2)",
      }}
    >
      <motion.div
        role="button"
        tabIndex={0}
        onClick={handleToggle}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleToggle();
          }
        }}
        aria-label={isOpen ? page.text : copy.scrapbook.ui.flipNote}
        whileHover={!reducedMotion ? { scale: 1.02 } : undefined}
        whileTap={!reducedMotion ? { scale: 0.98 } : undefined}
        style={{
          position: "relative",
          backgroundColor: "#FFF9E6",
          padding: "var(--space-6) var(--space-5)",
          borderRadius: "var(--radius-sm)",
          boxShadow: "0 8px 24px rgba(89, 70, 56, 0.12)",
          maxWidth: "320px",
          width: "100%",
          minHeight: "260px",
          cursor: "pointer",
          outline: "none",
          transform: "rotate(1.5deg)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          border: "1px solid rgba(232, 217, 206, 0.8)",
        }}
      >
        {/* Sticky Note Pin / Tape Graphic */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: "-10px",
            left: "50%",
            transform: "translateX(-50%)",
            width: "70px",
            height: "20px",
            backgroundColor: "rgba(119, 124, 105, 0.5)",
            backdropFilter: "blur(1px)",
            boxShadow: "0 2px 4px rgba(0,0,0,0.06)",
          }}
        />

        <AnimatePresence mode="wait">
          {!isOpen ? (
            <motion.div
              key="closed-note"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "var(--space-3)",
              }}
            >
              <span style={{ fontSize: "32px" }}>💌</span>
              <p
                style={{
                  fontFamily: "var(--font-hand)",
                  fontSize: "22px",
                  color: "var(--rose-strong)",
                  lineHeight: 1.3,
                }}
              >
                {copy.scrapbook.ui.flipNote}
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="open-note"
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              style={{ width: "100%" }}
            >
              <p
                style={{
                  fontFamily: "var(--font-hand)",
                  fontSize: "24px",
                  color: "var(--brown)",
                  lineHeight: 1.45,
                }}
              >
                {page.text}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Folded Corner Accent */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            bottom: 0,
            right: 0,
            width: 0,
            height: 0,
            borderStyle: "solid",
            borderWidth: "0 0 24px 24px",
            borderColor: "transparent transparent var(--cream) transparent",
            filter: "drop-shadow(-2px -2px 2px rgba(0,0,0,0.08))",
          }}
        />
      </motion.div>
    </div>
  );
}

