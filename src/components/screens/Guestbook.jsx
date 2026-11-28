// src/components/screens/Guestbook.jsx
import { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useJourney } from "../../state/useJourney";
import { copy } from "../../content";
import { config } from "../../config";
import { t } from "../../lib/interpolate";
import { Button } from "../Button";
import { CatCharacter } from "../CatCharacter";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import { saveGuestbook } from "../../lib/responses";

export function Guestbook() {
  const { state, next } = useJourney();
  const reducedMotion = useReducedMotion();

  const [nickname, setNickname] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");

  const [isSending, setIsSending] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const lastSubmitTime = useRef(0);

  const trimmedMessage = message.trim();
  const trimmedNickname = nickname.trim();

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (isSending || isSuccess) return;

    // Cooldown check (5s)
    const now = Date.now();
    const cooldownMs = config.timings?.guestbookCooldownMs || 5000;
    if (now - lastSubmitTime.current < cooldownMs) {
      return;
    }

    setErrorMessage(null);

    // Validation
    if (!trimmedMessage) {
      setErrorMessage(copy.guestbook.validation.messageRequired);
      return;
    }
    if (trimmedMessage.length > 1000) {
      setErrorMessage(copy.guestbook.validation.messageTooLong);
      return;
    }
    if (trimmedNickname.length > 40) {
      setErrorMessage(copy.guestbook.validation.nicknameTooLong);
      return;
    }

    // Bot honeypot check: pretend success immediately without sending
    if (honeypot) {
      setIsSuccess(true);
      return;
    }

    lastSubmitTime.current = now;
    setIsSending(true);

    try {
      const res = await saveGuestbook({
        sessionId: null, // always null to avoid FK violations on failed sessions
        nickname: trimmedNickname || null,
        message: trimmedMessage,
      });

      if (res.ok) {
        setIsSuccess(true);
      } else {
        // Reset cooldown so "Try again" works immediately
        lastSubmitTime.current = 0;
        setErrorMessage(copy.guestbook.error);
      }
    } catch {
      // On error, keep text intact and show error message
      lastSubmitTime.current = 0;
      setErrorMessage(copy.guestbook.error);
    } finally {
      setIsSending(false);
    }
  };

  const counterText = t(copy.guestbook.counter, {
    count: message.length,
  });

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
      <AnimatePresence mode="wait">
        {/* SUCCESS STATE */}
        {isSuccess ? (
          <motion.div
            key="success-card"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "var(--space-4)",
              gap: "var(--space-4)",
            }}
          >
            <CatCharacter
              state="happy"
              alt={copy.guestbook.successCatAlt}
              size={150}
            />

            <div
              style={{
                backgroundColor: "#FFFFFF",
                padding: "var(--space-5) var(--space-4)",
                borderRadius: "var(--radius-md)",
                boxShadow: "var(--shadow-soft)",
                border: "1.5px solid var(--beige)",
                maxWidth: "340px",
                width: "100%",
              }}
            >
              <h2
                style={{
                  fontSize: "20px",
                  color: "var(--rose-strong)",
                  marginBottom: "var(--space-2)",
                }}
              >
                {copy.guestbook.successTitle}
              </h2>
              <p
                style={{
                  fontSize: "16px",
                  color: "var(--brown)",
                  lineHeight: 1.45,
                }}
              >
                {copy.guestbook.success}
              </p>
            </div>

            <div style={{ width: "100%", maxWidth: "320px", marginTop: "var(--space-3)" }}>
              <Button onClick={next}>{copy.guestbook.continueButton}</Button>
            </div>
          </motion.div>
        ) : (
          /* FORM STATE */
          <motion.div
            key="form"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              width: "100%",
            }}
          >
            {/* Header Titles */}
            <div>
              <h2 style={{ fontSize: "22px", marginBottom: "var(--space-1)" }}>
                {copy.guestbook.title}
              </h2>
              <p style={{ fontSize: "15px", color: "var(--sage)", marginBottom: "var(--space-2)" }}>
                {copy.guestbook.subtitle}
              </p>
            </div>

            {/* Form Fields */}
            <form
              onSubmit={handleSubmit}
              noValidate
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "var(--space-3)",
                width: "100%",
                maxWidth: "340px",
                marginInline: "auto",
                textAlign: "left",
              }}
            >
              {/* Honeypot anti-bot input */}
              <input
                type="text"
                name="website_hp"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="sr-only"
              />

              {/* Nickname Field */}
              <div>
                <label
                  htmlFor="nickname"
                  style={{
                    display: "block",
                    fontSize: "13px",
                    fontWeight: "600",
                    color: "var(--brown)",
                    marginBottom: "var(--space-1)",
                  }}
                >
                  {copy.guestbook.nicknameLabel}
                </label>
                <input
                  id="nickname"
                  type="text"
                  maxLength={40}
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder={copy.guestbook.nicknamePlaceholder}
                  disabled={isSending}
                  style={{
                    width: "100%",
                    minHeight: "44px",
                    padding: "8px 12px",
                    borderRadius: "var(--radius-sm)",
                    border: "1.5px solid var(--beige)",
                    backgroundColor: "#FFFFFF",
                    fontSize: "16px",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              {/* Message Field */}
              <div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "var(--space-1)",
                  }}
                >
                  <label
                    htmlFor="message"
                    style={{
                      fontSize: "13px",
                      fontWeight: "600",
                      color: "var(--brown)",
                    }}
                  >
                    {copy.guestbook.messageLabel} *
                  </label>
                  <span
                    style={{
                      fontSize: "12px",
                      color: message.length > 1000 ? "var(--rose-strong)" : "var(--sage)",
                    }}
                  >
                    {counterText}
                  </span>
                </div>
                <textarea
                  id="message"
                  required
                  rows={4}
                  maxLength={1100}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={copy.guestbook.messagePlaceholder}
                  disabled={isSending}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: "var(--radius-sm)",
                    border: "1.5px solid var(--beige)",
                    backgroundColor: "#FFFFFF",
                    fontSize: "16px",
                    lineHeight: 1.4,
                    resize: "none",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              {/* Error Message Announcement */}
              {errorMessage && (
                <div
                  role="alert"
                  aria-live="polite"
                  style={{
                    fontSize: "13px",
                    color: "var(--rose-strong)",
                    backgroundColor: "var(--beige)",
                    padding: "8px 12px",
                    borderRadius: "var(--radius-sm)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span>{errorMessage}</span>
                  <button
                    type="button"
                    onClick={handleSubmit}
                    style={{
                      fontSize: "12px",
                      fontWeight: "bold",
                      color: "var(--rose-strong)",
                      textDecoration: "underline",
                      cursor: "pointer",
                      padding: "4px",
                    }}
                  >
                    {copy.guestbook.retryButton}
                  </button>
                </div>
              )}

              {/* Send Button */}
              <div style={{ marginTop: "var(--space-1)" }}>
                <Button
                  type="submit"
                  disabled={isSending}
                  style={{ width: "100%", maxWidth: "100%" }}
                >
                  {isSending ? copy.guestbook.sending : copy.guestbook.sendButton}
                </Button>
              </div>
            </form>

            {/* Bottom: Privacy Note & Skip Button */}
            <div style={{ marginTop: "var(--space-3)" }}>
              <p
                style={{
                  fontSize: "13px",
                  color: "var(--sage)",
                  marginBottom: "var(--space-2)",
                  opacity: 0.9,
                }}
              >
                {copy.guestbook.privacy}
              </p>

              <button
                type="button"
                onClick={next}
                style={{
                  fontSize: "14px",
                  color: "var(--sage)",
                  textDecoration: "underline",
                  padding: "6px 12px",
                  cursor: "pointer",
                  minHeight: "var(--tap-min)",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {copy.guestbook.skipButton}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
