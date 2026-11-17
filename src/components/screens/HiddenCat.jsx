// src/components/screens/HiddenCat.jsx
import { useState, useRef, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useJourney } from "../../state/useJourney";
import { copy } from "../../content";
import { config } from "../../config";
import { Button } from "../Button";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import { isHit } from "../../lib/hitTest";

export function HiddenCat() {
  const { state, gameMiss, gameFound, setHintUsed, next } = useJourney();
  const reducedMotion = useReducedMotion();
  const sceneRef = useRef(null);

  const [found, setFound] = useState(false);
  const [feedback, setFeedback] = useState(null); // { message, id }
  const [ripple, setRipple] = useState(null); // { x, y, id }
  const [manualHintRevealed, setManualHintRevealed] = useState(false);
  const lastWrongIndexRef = useRef(-1);

  // Debug hotspot mode
  const isDebug = useMemo(() => {
    if (!import.meta.env.DEV || typeof window === "undefined") return false;
    const params = new URLSearchParams(window.location.search);
    return params.get("debug") === "hotspot";
  }, []);
  const [debugCoords, setDebugCoords] = useState(null);

  const target = config.game.target || { x: 71.5, y: 63.0, w: 12, h: 10 };
  const hintThreshold = config.game.hintAfterMisses || 3;
  const sparkleThreshold = config.game.sparkleAfterMisses || 6;

  const shouldShowTextHint =
    manualHintRevealed || state.gameAttempts >= hintThreshold;
  const shouldShowSparkle =
    !found && (manualHintRevealed || state.gameAttempts >= sparkleThreshold);

  useEffect(() => {
    if (shouldShowTextHint || shouldShowSparkle) {
      setHintUsed();
    }
  }, [shouldShowTextHint, shouldShowSparkle, setHintUsed]);

  const handlePointerDown = (e) => {
    if (found || !sceneRef.current) return;

    // Check hit
    const hit = isHit(e, sceneRef.current, target, config.game.minTapPx || 44);

    // Track pointer pos for ripple / debug
    const rect = sceneRef.current.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const pctX = ((px / rect.width) * 100).toFixed(1);
    const pctY = ((py / rect.height) * 100).toFixed(1);

    if (isDebug) {
      setDebugCoords({ x: pctX, y: pctY });
      // eslint-disable-next-line no-console
      console.log(`[Hotspot Debug] Tap at x: ${pctX}%, y: ${pctY}% | Hit: ${hit}`);
    }

    if (hit) {
      setFound(true);
      gameFound();
      setFeedback({
        message: copy.game.found,
        isSuccess: true,
        id: Date.now(),
      });
      setRipple(null);
    } else {
      gameMiss();

      // Pick a random wrong message (not repeating the immediate previous one)
      const wrongList = copy.game.wrong;
      let nextIndex = Math.floor(Math.random() * wrongList.length);
      if (wrongList.length > 1 && nextIndex === lastWrongIndexRef.current) {
        nextIndex = (nextIndex + 1) % wrongList.length;
      }
      lastWrongIndexRef.current = nextIndex;

      setFeedback({
        message: wrongList[nextIndex],
        isSuccess: false,
        id: Date.now(),
      });

      // Temporary ripple
      setRipple({ x: px, y: py, id: Date.now() });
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
        paddingBlock: "var(--space-2)",
        minHeight: "100%",
      }}
    >
      {/* Title & Prompt */}
      <div>
        <h2 style={{ fontSize: "22px", marginBottom: "var(--space-1)" }}>
          {copy.game.title}
        </h2>
        <p style={{ fontSize: "15px", color: "var(--sage)" }}>
          {copy.game.subtitle}
        </p>

        {/* Live status announcement for screen readers & visual feedback */}
        <div
          role="status"
          aria-live="polite"
          style={{
            minHeight: "36px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginTop: "var(--space-1)",
          }}
        >
          <AnimatePresence mode="wait">
            {feedback && (
              <motion.span
                key={feedback.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                style={{
                  fontSize: "14px",
                  fontWeight: "600",
                  color: feedback.isSuccess ? "var(--rose-strong)" : "var(--brown)",
                  backgroundColor: feedback.isSuccess ? "var(--beige)" : "rgba(255, 255, 255, 0.8)",
                  padding: "4px 12px",
                  borderRadius: "var(--radius-sm)",
                  boxShadow: "var(--shadow-soft)",
                }}
              >
                {feedback.message}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Mini Game Scene */}
      <div
        ref={sceneRef}
        onPointerDown={handlePointerDown}
        style={{
          position: "relative",
          width: "100%",
          maxWidth: "var(--column-max)",
          aspectRatio: config.game.aspectRatio || "4 / 5",
          marginInline: "auto",
          borderRadius: "var(--radius-md)",
          overflow: "hidden",
          boxShadow: "var(--shadow-soft)",
          touchAction: "manipulation",
          userSelect: "none",
          cursor: found ? "default" : "pointer",
          backgroundColor: "var(--beige)",
        }}
      >
        <img
          src={config.game.roomSrc}
          alt={copy.game.sceneAlt}
          draggable={false}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
            pointerEvents: "none",
          }}
        />

        {/* Sparkle hint around target when 6+ misses */}
        {shouldShowSparkle && (
          <motion.div
            animate={
              !reducedMotion
                ? { scale: [1, 1.25, 1], opacity: [0.5, 1, 0.5] }
                : undefined
            }
            transition={{ repeat: Infinity, duration: 1.5 }}
            style={{
              position: "absolute",
              left: `${target.x}%`,
              top: `${target.y}%`,
              transform: "translate(-50%, -50%)",
              width: "48px",
              height: "48px",
              borderRadius: "50%",
              border: "2px dashed var(--rose-strong)",
              backgroundColor: "rgba(217, 169, 160, 0.3)",
              pointerEvents: "none",
            }}
          />
        )}

        {/* Found Cat Pop-out */}
        {found && (
          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { scale: 0, y: 15 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ type: "spring", damping: 14, stiffness: 200 }}
            style={{
              position: "absolute",
              left: `${target.x}%`,
              top: `${target.y}%`,
              transform: "translate(-50%, -50%)",
              width: "72px",
              height: "72px",
              pointerEvents: "none",
              zIndex: 5,
            }}
          >
            <img
              src="/cats/hidden-cat.svg"
              alt={copy.game.found}
              style={{ width: "100%", height: "100%", display: "block" }}
            />
          </motion.div>
        )}

        {/* Miss Tap Ripple */}
        {!reducedMotion && ripple && (
          <motion.div
            key={ripple.id}
            initial={{ scale: 0.2, opacity: 0.8 }}
            animate={{ scale: 1.6, opacity: 0 }}
            transition={{ duration: 0.45 }}
            style={{
              position: "absolute",
              left: ripple.x - 18,
              top: ripple.y - 18,
              width: "36px",
              height: "36px",
              borderRadius: "50%",
              border: "2px solid var(--rose-strong)",
              backgroundColor: "rgba(169, 100, 90, 0.2)",
              pointerEvents: "none",
            }}
          />
        )}

        {/* Development Debug Overlay (?debug=hotspot) */}
        {isDebug && (
          <>
            <div
              style={{
                position: "absolute",
                left: `${target.x - target.w / 2}%`,
                top: `${target.y - target.h / 2}%`,
                width: `${target.w}%`,
                height: `${target.h}%`,
                border: "2px solid red",
                backgroundColor: "rgba(255, 0, 0, 0.25)",
                pointerEvents: "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "10px",
                color: "red",
                fontWeight: "bold",
              }}
            >
              CAT TARGET
            </div>
            {debugCoords && (
              <div
                style={{
                  position: "absolute",
                  bottom: "8px",
                  left: "8px",
                  backgroundColor: "rgba(0, 0, 0, 0.75)",
                  color: "#fff",
                  padding: "4px 8px",
                  borderRadius: "4px",
                  fontSize: "12px",
                  fontFamily: "monospace",
                }}
              >
                Tap: x: {debugCoords.x}%, y: {debugCoords.y}%
              </div>
            )}
          </>
        )}
      </div>

      {/* Hints & Continue Button */}
      <div style={{ marginTop: "var(--space-2)" }}>
        {/* Text Hint reveal (after 3 misses or button tap) */}
        {!found && shouldShowTextHint && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              fontSize: "14px",
              color: "var(--brown)",
              backgroundColor: "var(--beige)",
              padding: "6px 14px",
              borderRadius: "var(--radius-sm)",
              marginBottom: "var(--space-2)",
              display: "inline-block",
            }}
          >
            💡 {copy.game.hintText}
          </motion.div>
        )}

        {/* Accessible manual hint request button if not yet revealed and not found */}
        {!found && !shouldShowTextHint && (
          <button
            type="button"
            onClick={() => setManualHintRevealed(true)}
            style={{
              fontSize: "13px",
              color: "var(--sage)",
              textDecoration: "underline",
              padding: "8px",
              marginBottom: "var(--space-1)",
              cursor: "pointer",
            }}
          >
            {copy.game.hintButton}
          </button>
        )}

        {/* Continue button after found */}
        <div style={{ minHeight: "52px", display: "flex", alignItems: "center" }}>
          <AnimatePresence>
            {found && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                style={{ width: "100%" }}
              >
                <Button onClick={next}>{copy.game.continueButton}</Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
