// src/components/screens/Gift.jsx
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useJourney } from "../../state/useJourney";
import { copy } from "../../content";
import { Button } from "../Button";
import { useReducedMotion } from "../../hooks/useReducedMotion";

export function Gift() {
  const { next } = useJourney();
  const reducedMotion = useReducedMotion();

  const [isOpen, setIsOpen] = useState(false);

  const handleOpen = () => {
    if (isOpen) return;
    setIsOpen(true);
  };

  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        textAlign: "center",
        paddingBlock: "var(--space-5)",
        minHeight: "100%",
      }}
    >
      {/* Title & Instruction */}
      <div style={{ marginTop: "var(--space-2)" }}>
        <h2 style={{ fontSize: "28px", marginBottom: "var(--space-2)" }}>
          {copy.gift.title}
        </h2>
        <p style={{ fontSize: "16px", color: "var(--sage)" }}>
          {isOpen ? copy.gift.openedAlt : copy.gift.instruction}
        </p>
      </div>

      {/* Interactive Gift Box */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          marginBlock: "var(--space-4)",
        }}
      >
        <motion.div
          onClick={handleOpen}
          role="button"
          tabIndex={0}
          aria-label={isOpen ? copy.gift.openedAlt : copy.gift.openButton}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleOpen();
            }
          }}
          whileTap={!reducedMotion && !isOpen ? { scale: 0.95 } : undefined}
          animate={
            !isOpen && !reducedMotion
              ? {
                  rotate: [0, -2, 2, -1, 1, 0],
                  transition: {
                    repeat: Infinity,
                    repeatDelay: 2.5,
                    duration: 0.8,
                  },
                }
              : undefined
          }
          style={{
            cursor: isOpen ? "default" : "pointer",
            outline: "none",
            userSelect: "none",
            touchAction: "manipulation",
          }}
        >
          <AnimatePresence mode="wait">
            {!isOpen ? (
              <motion.img
                key="closed"
                src="/gift/box-closed.svg"
                alt={copy.gift.boxAlt}
                width={210}
                height={210}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                transition={{ duration: 0.3 }}
                style={{
                  display: "block",
                  filter: "drop-shadow(0 8px 16px rgba(89, 70, 56, 0.15))",
                }}
                draggable={false}
              />
            ) : (
              <motion.img
                key="open"
                src="/gift/box-open.svg"
                alt={copy.gift.openedAlt}
                width={210}
                height={210}
                initial={
                  reducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.85, y: 10 }
                }
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ type: "spring", damping: 15, stiffness: 220 }}
                style={{
                  display: "block",
                  filter: "drop-shadow(0 10px 20px rgba(169, 100, 90, 0.2))",
                }}
                draggable={false}
              />
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Button Action Area */}
      <div style={{ minHeight: "56px", display: "flex", alignItems: "center" }}>
        <AnimatePresence mode="wait">
          {!isOpen ? (
            <motion.div
              key="open-button"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              style={{ width: "100%" }}
            >
              <Button onClick={handleOpen}>{copy.gift.openButton}</Button>
            </motion.div>
          ) : (
            <motion.div
              key="continue-button"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              style={{ width: "100%" }}
            >
              <Button onClick={next}>
                {copy.gift.continueButton}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
