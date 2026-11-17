// src/components/screens/Curiosity.jsx
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useJourney } from "../../state/useJourney";
import { copy } from "../../content";
import { Button } from "../Button";
import { CatCharacter } from "../CatCharacter";
import { SpeechBubble } from "../SpeechBubble";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import { saveAnswer } from "../../lib/responses";

export function Curiosity() {
  const { state, answer, next } = useJourney();
  const reducedMotion = useReducedMotion();

  const [selectedOption, setSelectedOption] = useState(
    () => state.answers?.connection || null,
  );
  const [isSkipped, setIsSkipped] = useState(false);

  const isAnsweredOrSkipped = Boolean(selectedOption || isSkipped);

  const handleSelect = (option) => {
    setSelectedOption(option);
    setIsSkipped(false);
    answer("connection", option);

    // Save answer to Supabase if not in replay mode
    if (!state.isReplay && state.sessionId) {
      saveAnswer({
        sessionId: state.sessionId,
        questionType: "connection",
        answer: option,
      });
    }
  };

  const handleSkip = () => {
    setIsSkipped(true);
    setSelectedOption(null);
    answer("connection", "skipped");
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
      {/* Top Header & Cat */}
      <div>
        <h2
          style={{
            fontSize: "22px",
            marginBottom: "var(--space-2)",
            color: "var(--brown)",
          }}
        >
          {copy.curiosity.question}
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
          <div
            style={{
              minHeight: "48px",
              display: "flex",
              alignItems: "flex-end",
              marginBottom: "var(--space-1)",
            }}
          >
            <AnimatePresence mode="wait">
              {isAnsweredOrSkipped ? (
                <SpeechBubble key="reply" tail="bottom">
                  {copy.curiosity.reply}
                </SpeechBubble>
              ) : null}
            </AnimatePresence>
          </div>

          <CatCharacter
            state={isAnsweredOrSkipped ? "happy" : "idle"}
            alt={copy.mood.catAlt}
            size={120}
          />
        </div>
      </div>

      {/* Options List */}
      <div
        role="radiogroup"
        aria-label={copy.curiosity.question}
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
        {copy.curiosity.options.map((option) => {
          const isSelected = selectedOption === option;

          return (
            <motion.button
              key={option}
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
              <span>{option}</span>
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

      {/* Bottom Area: Privacy, Skip, Continue */}
      <div>
        <p
          style={{
            fontSize: "13px",
            color: "var(--sage)",
            marginBottom: "var(--space-3)",
            opacity: 0.9,
          }}
        >
          {copy.curiosity.privacy}
        </p>

        <div style={{ minHeight: "56px", display: "flex", flexDirection: "column", alignItems: "center", gap: "var(--space-2)" }}>
          <AnimatePresence mode="wait">
            {isAnsweredOrSkipped ? (
              <motion.div
                key="continue"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                style={{ width: "100%" }}
              >
                <Button onClick={next}>{copy.curiosity.continueButton}</Button>
              </motion.div>
            ) : (
              <motion.button
                key="skip"
                type="button"
                onClick={handleSkip}
                style={{
                  fontSize: "14px",
                  color: "var(--sage)",
                  textDecoration: "underline",
                  padding: "8px 16px",
                  cursor: "pointer",
                  minHeight: "var(--tap-min)",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {copy.curiosity.skipButton}
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
