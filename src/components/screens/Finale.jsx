// src/components/screens/Finale.jsx
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useJourney } from "../../state/useJourney";
import { copy } from "../../content";
import { t } from "../../lib/interpolate";
import { Button } from "../Button";
import { Confetti } from "../Confetti";
import { useReducedMotion } from "../../hooks/useReducedMotion";

export function Finale() {
  const { resetJourney } = useJourney();
  const reducedMotion = useReducedMotion();

  const [isBlown, setIsBlown] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  const handleBlowCandle = () => {
    if (isBlown) return;
    setIsBlown(true);
    if (!reducedMotion) {
      setShowConfetti(true);
    }
  };

  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        textAlign: "center",
        paddingBlock: "var(--space-4)",
        minHeight: "100%",
        position: "relative",
      }}
    >
      {/* Warm ambient background shift */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 50% 50%, rgba(232, 217, 206, 0.5) 0%, rgba(247, 243, 235, 0) 70%)",
          pointerEvents: "none",
          zIndex: 0,
        }}
      />

      {/* Confetti celebration burst */}
      {showConfetti && <Confetti />}

      {/* Top Prompts & Messages */}
      <div>
        <AnimatePresence mode="wait">
          {!isBlown ? (
            <motion.div
              key="wish-prompt"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.3 }}
              style={{ marginTop: "var(--space-2)" }}
            >
              <h2
                style={{
                  fontSize: "24px",
                  color: "var(--brown)",
                  marginBottom: "var(--space-2)",
                  lineHeight: 1.3,
                }}
              >
                {copy.finale.wishPrompt}
              </h2>
              <p style={{ fontSize: "14px", color: "var(--sage)" }}>
                {copy.finale.blowHint}
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="birthday-greeting"
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              style={{ marginTop: "var(--space-2)" }}
            >
              <h1
                style={{
                  fontSize: "32px",
                  color: "var(--rose-strong)",
                  marginBottom: "var(--space-2)",
                  lineHeight: 1.25,
                }}
              >
                {t(copy.finale.greeting)}
              </h1>
              <p
                style={{
                  fontSize: "16px",
                  color: "var(--brown)",
                  lineHeight: 1.5,
                  maxWidth: "340px",
                  marginInline: "auto",
                }}
              >
                {copy.finale.message}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Center Cat with Cake */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          marginBlock: "var(--space-3)",
        }}
      >
        <motion.div
          role="button"
          tabIndex={!isBlown ? 0 : -1}
          onClick={handleBlowCandle}
          onKeyDown={(e) => {
            if (!isBlown && (e.key === "Enter" || e.key === " ")) {
              e.preventDefault();
              handleBlowCandle();
            }
          }}
          aria-label={!isBlown ? copy.finale.wishPrompt : t(copy.finale.greeting)}
          whileHover={!reducedMotion && !isBlown ? { scale: 1.02 } : undefined}
          whileTap={!reducedMotion && !isBlown ? { scale: 0.96 } : undefined}
          style={{
            cursor: !isBlown ? "pointer" : "default",
            outline: "none",
            userSelect: "none",
            touchAction: "manipulation",
          }}
        >
          <AnimatePresence mode="wait">
            {!isBlown ? (
              <motion.img
                key="cake-lit"
                src="/cats/cake-lit.png"
                alt={copy.finale.cakeAlt}
                width={200}
                height={200}
                initial={
                  reducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, x: -30, y: 8 }
                }
                animate={{ opacity: 1, x: 0, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                style={{
                  display: "block",
                  filter: "drop-shadow(0 8px 20px rgba(169, 100, 90, 0.2))",
                }}
                draggable={false}
              />
            ) : (
              <motion.img
                key="cake-blown"
                src="/cats/cake-blown.png"
                alt={t(copy.finale.greeting)}
                width={200}
                height={200}
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                style={{
                  display: "block",
                  filter: "drop-shadow(0 8px 20px rgba(89, 70, 56, 0.15))",
                }}
                draggable={false}
              />
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Bottom Area: Replay button */}
      <div style={{ minHeight: "56px", display: "flex", alignItems: "center" }}>
        <AnimatePresence>
          {isBlown && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, delay: 0.3 }}
              style={{ width: "100%" }}
            >
              <Button onClick={resetJourney}>{copy.finale.replayButton}</Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
