// src/components/screens/Welcome.jsx
import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useJourney } from "../../state/useJourney";
import { copy } from "../../content";
import { config } from "../../config";
import { t } from "../../lib/interpolate";
import { Button } from "../Button";
import { CatCharacter } from "../CatCharacter";
import { SpeechBubble } from "../SpeechBubble";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import { startSession } from "../../lib/session";
import { musicController } from "../../lib/audio";

export function Welcome() {
  const { state, setSession, next } = useJourney();
  const reducedMotion = useReducedMotion();

  const [catState, setCatState] = useState("sleeping"); // "sleeping" | "waking" | "idle"
  const [showHintBubble, setShowHintBubble] = useState(false);
  const [isAwake, setIsAwake] = useState(false);

  const handleStart = () => {
    // 1. Play background music (caught silently if blocked by autoplay)
    try {
      musicController.play();
    } catch {
      // Ignore
    }

    // 2. Start session in background (non-blocking)
    if (!state.sessionId) {
      startSession({ isReplay: state.isReplay })
        .then((id) => {
          if (id) {
            setSession({ sessionId: id, isReplay: state.isReplay });
          }
        })
        .catch(() => {});
    }

    // 3. Immediately advance to next screen
    next();
  };

  const handleWakeUp = useCallback(() => {
    setIsAwake((prev) => {
      if (prev) return prev;
      setShowHintBubble(false);
      setCatState("waking");
      return true;
    });
  }, []);

  // Timer for the "tap me?" hint bubble (2.5s)
  useEffect(() => {
    if (isAwake) return;
    const hintDelay = config.timings?.welcomeHintDelayMs || 2500;
    const hintTimer = setTimeout(() => {
      setShowHintBubble(true);
    }, hintDelay);

    return () => clearTimeout(hintTimer);
  }, [isAwake]);

  // Fallback timer for "Let's Start" button (6s)
  useEffect(() => {
    if (isAwake) return;
    const fallbackDelay = config.timings?.welcomeFallbackMs || 6000;
    const fallbackTimer = setTimeout(() => {
      handleWakeUp();
    }, fallbackDelay);

    return () => clearTimeout(fallbackTimer);
  }, [isAwake, handleWakeUp]);

  // Transition from waking to idle
  useEffect(() => {
    if (isAwake && catState === "waking") {
      const wakeTimer = setTimeout(() => {
        setCatState("idle");
      }, reducedMotion ? 50 : 600);
      return () => clearTimeout(wakeTimer);
    }
  }, [isAwake, catState, reducedMotion]);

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
      {/* Top Titles */}
      <div style={{ marginTop: "var(--space-2)" }}>
        <h1
          style={{
            fontSize: "32px",
            marginBottom: "var(--space-2)",
            color: "var(--brown)",
          }}
        >
          {t(copy.welcome.title)}
        </h1>
        <p
          style={{
            fontSize: "17px",
            color: "var(--brown)",
            marginBottom: "var(--space-1)",
          }}
        >
          {copy.welcome.body}
        </p>
        <p
          style={{
            fontSize: "14px",
            color: "var(--sage)",
          }}
        >
          {copy.welcome.subtext}
        </p>
      </div>

      {/* Center Cat & Speech Bubble (tapping either wakes the cat) */}
      <div
        role={!isAwake ? "button" : undefined}
        tabIndex={!isAwake ? 0 : undefined}
        onClick={!isAwake ? handleWakeUp : undefined}
        onKeyDown={
          !isAwake
            ? (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleWakeUp();
                }
              }
            : undefined
        }
        aria-label={!isAwake ? copy.welcome.tapHint : undefined}
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          marginBlock: "var(--space-4)",
          cursor: !isAwake ? "pointer" : "default",
          outline: "none",
          userSelect: "none",
          touchAction: "manipulation",
        }}
      >
        <div style={{ minHeight: "52px", display: "flex", alignItems: "flex-end", marginBottom: "var(--space-2)" }}>
          <AnimatePresence mode="wait">
            {!isAwake && !showHintBubble && (
              <SpeechBubble key="sleeping">
                {copy.welcome.sleepingBubble}
              </SpeechBubble>
            )}
            {!isAwake && showHintBubble && (
              <SpeechBubble key="tapHint" pulse={true}>
                {copy.welcome.tapHint}
              </SpeechBubble>
            )}
          </AnimatePresence>
        </div>

        <CatCharacter
          state={catState}
          alt={copy.welcome.catAlt}
          size={190}
        />
      </div>

      {/* Bottom Button Area */}
      <div style={{ minHeight: "56px", display: "flex", alignItems: "center" }}>
        <AnimatePresence>
          {isAwake && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              style={{ width: "100%" }}
            >
              <Button onClick={handleStart}>{copy.welcome.startButton}</Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
