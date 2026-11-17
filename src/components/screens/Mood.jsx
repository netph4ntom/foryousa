// src/components/screens/Mood.jsx
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useJourney } from "../../state/useJourney";
import { copy } from "../../content";
import { Button } from "../Button";
import { CatCharacter } from "../CatCharacter";
import { SpeechBubble } from "../SpeechBubble";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import { saveAnswer } from "../../lib/responses";

export function Mood() {
  const { state, answer, next } = useJourney();
  const reducedMotion = useReducedMotion();

  // If already answered in state, use that
  const [selectedId, setSelectedId] = useState(() => state.answers?.daily_mood || null);

  const selectedOption = copy.mood.options.find((opt) => opt.id === selectedId);

  const handleSelect = (option) => {
    setSelectedId(option.id);
    answer("daily_mood", option.id);

    // Save answer to Supabase if not in replay mode
    if (!state.isReplay && state.sessionId) {
      saveAnswer({
        sessionId: state.sessionId,
        questionType: "daily_mood",
        answer: option.id,
      });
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
      }}
    >
      {/* Question and Cat */}
      <div>
        <h2
          style={{
            fontSize: "22px",
            marginBottom: "var(--space-2)",
            color: "var(--brown)",
          }}
        >
          {copy.mood.question}
        </h2>

        {/* Cat with response bubble */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            marginBlock: "var(--space-2)",
          }}
        >
          <div style={{ minHeight: "48px", display: "flex", alignItems: "flex-end", marginBottom: "var(--space-1)" }}>
            <AnimatePresence mode="wait">
              {selectedOption ? (
                <SpeechBubble key={selectedOption.id} tail="bottom">
                  {selectedOption.reply}
                </SpeechBubble>
              ) : null}
            </AnimatePresence>
          </div>

          <CatCharacter
            state={selectedOption ? "happy" : "idle"}
            alt={copy.mood.catAlt}
            size={130}
          />
        </div>
      </div>

      {/* Option Cards */}
      <div
        role="radiogroup"
        aria-label={copy.mood.question}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "var(--space-2)",
          marginBlock: "var(--space-2)",
          width: "100%",
          maxWidth: "340px",
          marginInline: "auto",
        }}
      >
        {copy.mood.options.map((option) => {
          const isSelected = selectedId === option.id;

          return (
            <motion.button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => handleSelect(option)}
              whileTap={!reducedMotion ? { scale: 0.98 } : undefined}
              style={{
                minHeight: "var(--tap-min)",
                padding: "var(--space-3) var(--space-4)",
                borderRadius: "var(--radius-md)",
                backgroundColor: isSelected ? "var(--beige)" : "#FFFFFF",
                border: isSelected
                  ? "2px solid var(--rose-strong)"
                  : "1.5px solid var(--beige)",
                boxShadow: isSelected ? "var(--shadow-soft)" : "none",
                color: "var(--brown)",
                fontSize: "15px",
                fontWeight: isSelected ? "600" : "500",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                textAlign: "left",
                cursor: "pointer",
                transition: "all 0.2s ease",
              }}
            >
              <span>{option.label}</span>
              {isSelected && (
                <span
                  style={{
                    color: "var(--rose-strong)",
                    fontSize: "18px",
                    fontWeight: "bold",
                    marginLeft: "var(--space-2)",
                  }}
                  aria-hidden="true"
                >
                  ✓
                </span>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Privacy note & Continue button */}
      <div>
        <p
          style={{
            fontSize: "13px",
            color: "var(--sage)",
            marginBottom: "var(--space-3)",
            opacity: 0.9,
          }}
        >
          {copy.mood.privacy}
        </p>

        <div style={{ minHeight: "52px", display: "flex", alignItems: "center" }}>
          <AnimatePresence>
            {selectedId && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                style={{ width: "100%" }}
              >
                <Button onClick={next}>{copy.mood.continueButton}</Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
