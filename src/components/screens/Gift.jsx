// src/components/screens/Gift.jsx
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useJourney } from "../../state/useJourney";
import { copy } from "../../content";
import { Button } from "../Button";
import { SpeechBubble } from "../SpeechBubble";
import { config } from "../../config";
import { useReducedMotion } from "../../hooks/useReducedMotion";

export function Gift() {
  const { next } = useJourney();
  const reducedMotion = useReducedMotion();

  const [isOpen, setIsOpen] = useState(false);

  const handleOpen = () => {
    if (isOpen) return;
    setIsOpen(true);
  };

  // Auto-navigate to Scrapbook after opening the gift box
  useEffect(() => {
    if (!isOpen) return;

    const timer = setTimeout(() => {
      next();
    }, config.timings?.giftAutoAdvanceMs || 2800);

    return () => clearTimeout(timer);
  }, [isOpen, next]);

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

      {/* Interactive Gift Area (Speech Bubble + Box & Peeking Cat) */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          marginBlock: "var(--space-3)",
        }}
      >
        {/* Speech Bubble above the cat */}
        <div
          style={{
            minHeight: "56px",
            display: "flex",
            alignItems: "flex-end",
            marginBottom: "var(--space-2)",
          }}
        >
          <AnimatePresence>
            {isOpen && (
              <SpeechBubble pulse={true} tail="bottom">
                {copy.gift.catSurprise}
              </SpeechBubble>
            )}
          </AnimatePresence>
        </div>

        {/* Box & Cat Container */}
        <motion.div
          onClick={!isOpen ? handleOpen : next}
          role="button"
          tabIndex={0}
          aria-label={isOpen ? copy.gift.openedAlt : copy.gift.openButton}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              if (!isOpen) handleOpen();
              else next();
            }
          }}
          whileTap={!reducedMotion ? { scale: 0.96 } : undefined}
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
            cursor: "pointer",
            outline: "none",
            userSelect: "none",
            touchAction: "manipulation",
          }}
        >
          <AnimatePresence mode="wait">
            {!isOpen ? (
              <div style={{ position: "relative", width: "210px", height: "210px" }}>
                {!reducedMotion && (
                  <>
                    <motion.span
                      aria-hidden="true"
                      animate={{
                        scale: [0.8, 1.25, 0.8],
                        opacity: [0.4, 1, 0.4],
                        rotate: [0, 15, 0],
                      }}
                      transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
                      style={{
                        position: "absolute",
                        top: "-8px",
                        right: "-4px",
                        fontSize: "20px",
                        color: "var(--rose-strong)",
                        pointerEvents: "none",
                        zIndex: 3,
                      }}
                    >
                      ✨
                    </motion.span>
                    <motion.span
                      aria-hidden="true"
                      animate={{
                        scale: [1, 0.75, 1],
                        opacity: [0.8, 0.3, 0.8],
                        rotate: [0, -20, 0],
                      }}
                      transition={{ repeat: Infinity, duration: 2.6, ease: "easeInOut", delay: 0.6 }}
                      style={{
                        position: "absolute",
                        bottom: "16px",
                        left: "-12px",
                        fontSize: "18px",
                        color: "var(--rose)",
                        pointerEvents: "none",
                        zIndex: 3,
                      }}
                    >
                      ✦
                    </motion.span>
                    <motion.span
                      aria-hidden="true"
                      animate={{
                        scale: [0.6, 1.1, 0.6],
                        opacity: [0.3, 0.85, 0.3],
                      }}
                      transition={{ repeat: Infinity, duration: 2.4, ease: "easeInOut", delay: 1.1 }}
                      style={{
                        position: "absolute",
                        top: "24px",
                        left: "-8px",
                        fontSize: "14px",
                        color: "var(--rose-strong)",
                        pointerEvents: "none",
                        zIndex: 3,
                      }}
                    >
                      ★
                    </motion.span>
                  </>
                )}
                <motion.img
                  key="closed"
                  src="/gift/box-closed.png"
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
              </div>
            ) : (
              <motion.div
                key="open-cat-stack"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                style={{
                  position: "relative",
                  width: "220px",
                  height: "260px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "flex-end",
                }}
              >
                {/* Cat peeking out from the box */}
                <motion.img
                  src="/cats/peeking.png"
                  alt={copy.welcome?.catAlt || "Cat"}
                  width={170}
                  height={170}
                  initial={
                    reducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: 35, scale: 0.75 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    type: "spring",
                    damping: 14,
                    stiffness: 190,
                    delay: 0.1,
                  }}
                  style={{
                    position: "absolute",
                    top: "14px",
                    zIndex: 2,
                    display: "block",
                    objectFit: "contain",
                    filter: "drop-shadow(0 4px 12px rgba(89, 70, 56, 0.15))",
                  }}
                  draggable={false}
                />

                {/* Open Box */}
                <motion.img
                  src="/gift/box-open.png"
                  alt={copy.gift.openedAlt}
                  width={210}
                  height={210}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  style={{
                    position: "relative",
                    zIndex: 1,
                    display: "block",
                    objectFit: "contain",
                    filter: "drop-shadow(0 8px 16px rgba(89, 70, 56, 0.15))",
                  }}
                  draggable={false}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Button Action Area */}
      <div style={{ minHeight: "56px", display: "flex", alignItems: "center" }}>
        <AnimatePresence mode="wait">
          {!isOpen && (
            <motion.div
              key="open-button"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              style={{ width: "100%" }}
            >
              <Button onClick={handleOpen}>{copy.gift.openButton}</Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
