// src/components/screens/Scrapbook/Lightbox.jsx
import { useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { copy } from "../../../content";
import { useReducedMotion } from "../../../hooks/useReducedMotion";

export function Lightbox({ isOpen, photo, onClose }) {
  const reducedMotion = useReducedMotion();

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !photo) return null;

  return (
    <AnimatePresence>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={photo.caption || photo.alt}
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        style={{
          position: "fixed",
          inset: 0,
          backgroundColor: "rgba(89, 70, 56, 0.75)",
          zIndex: 100,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "var(--space-4)",
          backdropFilter: "blur(4px)",
        }}
      >
        <motion.div
          onClick={(e) => e.stopPropagation()}
          initial={
            reducedMotion
              ? { opacity: 0 }
              : { opacity: 0, scale: 0.9, y: 15 }
          }
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          style={{
            backgroundColor: "#FFFFFF",
            padding: "var(--space-3) var(--space-3) var(--space-4)",
            borderRadius: "var(--radius-md)",
            maxWidth: "92vw",
            maxHeight: "85dvh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            boxShadow: "0 12px 32px rgba(0, 0, 0, 0.35)",
            position: "relative",
          }}
        >
          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.scrapbook.ui.closeLightbox}
            style={{
              position: "absolute",
              top: "-14px",
              right: "-14px",
              width: "36px",
              height: "36px",
              borderRadius: "50%",
              backgroundColor: "var(--rose-strong)",
              color: "#FFFFFF",
              border: "2px solid #FFFFFF",
              fontSize: "16px",
              fontWeight: "bold",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              boxShadow: "var(--shadow-soft)",
            }}
          >
            ✕
          </button>

          {/* Photo */}
          <img
            src={photo.src}
            alt={photo.alt}
            style={{
              maxWidth: "100%",
              maxHeight: "65dvh",
              objectFit: "contain",
              borderRadius: "var(--radius-sm)",
              display: "block",
            }}
          />

          {/* Caption */}
          {photo.caption && (
            <p
              style={{
                fontFamily: "var(--font-hand)",
                fontSize: "20px",
                color: "var(--brown)",
                marginTop: "var(--space-3)",
                textAlign: "center",
                lineHeight: 1.3,
              }}
            >
              {photo.caption}
            </p>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

