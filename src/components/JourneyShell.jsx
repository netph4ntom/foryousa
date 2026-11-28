// src/components/JourneyShell.jsx
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useJourney } from "../state/useJourney";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { ProgressDots } from "./ProgressDots";
import { copy } from "../content";
import { config } from "../config";
import { musicController } from "../lib/audio";

export function JourneyShell({ children }) {
  const { state, canGoBack, back } = useJourney();
  const reducedMotion = useReducedMotion();
  const [isMuted, setIsMuted] = useState(() => musicController.getMuted());

  useEffect(() => {
    return musicController.subscribe(({ isMuted: muted }) => {
      setIsMuted(muted);
    });
  }, []);

  const transitionMs = config.timings?.screenTransitionMs || 280;

  // Only opacity — no y/x shift on the outer shell to avoid triggering layout
  // on the entire page during transitions. Inner screens can still do their own motion.
  const transitionVariants = reducedMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
      }
    : {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
      };

  const enterTransition = { duration: transitionMs / 1000, ease: "easeOut" };
  const exitTransition  = { duration: (transitionMs * 0.6) / 1000, ease: "easeIn" };

  return (
    <div className="app-viewport">
      <header
        style={{
          width: "100%",
          maxWidth: "var(--column-max)",
          marginInline: "auto",
          padding: "var(--space-3) var(--space-4)",
          display: "grid",
          gridTemplateColumns: "44px 1fr 44px",
          alignItems: "center",
          minHeight: "56px",
          zIndex: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          {canGoBack ? (
            <button
              type="button"
              onClick={back}
              aria-label={copy.ui.back}
              style={{
                width: "44px",
                height: "44px",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--brown)",
                borderRadius: "var(--radius-sm)",
                fontSize: "20px",
                padding: 0,
              }}
            >
              ←
            </button>
          ) : (
            <div style={{ width: "44px", height: "44px" }} aria-hidden="true" />
          )}
        </div>

        <div style={{ display: "flex", justifyContent: "center" }}>
          <ProgressDots />
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          {/* Mute toggle button for background music */}
          {config.features?.music ? (
            <button
              type="button"
              onClick={() => musicController.toggleMute()}
              aria-label={isMuted ? copy.ui.muteOff : copy.ui.muteOn}
              style={{
                width: "44px",
                height: "44px",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--brown)",
                borderRadius: "var(--radius-sm)",
                fontSize: "20px",
                cursor: "pointer",
                padding: 0,
                opacity: isMuted ? 0.5 : 1,
                transition: "opacity var(--transition-fast)",
              }}
              title={isMuted ? copy.ui.muteOff : copy.ui.muteOn}
            >
              <span
                style={{
                  position: "relative",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  lineHeight: 1,
                }}
              >
                ♪
                {isMuted && (
                  <span
                    aria-hidden="true"
                    style={{
                      position: "absolute",
                      width: "120%",
                      height: "2px",
                      backgroundColor: "var(--brown)",
                      transform: "rotate(-45deg)",
                      borderRadius: "1px",
                    }}
                  />
                )}
              </span>
            </button>
          ) : (
            <div style={{ width: "44px", height: "44px" }} aria-hidden="true" />
          )}
        </div>
      </header>

      {/* Wrapping main in a relative container so exiting/entering screens
          overlap in place — prevents the white flash that mode="wait" causes */}
      <main
        className="column"
        style={{ position: "relative" }}
      >
        <AnimatePresence>
          <motion.div
            key={state.stage}
            variants={transitionVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={enterTransition}
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              width: "100%",
              willChange: "opacity",
              overflowY: "auto",
            }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
