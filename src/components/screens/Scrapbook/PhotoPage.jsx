// src/components/screens/Scrapbook/PhotoPage.jsx
import { motion } from "motion/react";
import { useReducedMotion } from "../../../hooks/useReducedMotion";

export function PhotoPage({ page, onOpenLightbox }) {
  const reducedMotion = useReducedMotion();

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        minHeight: "360px",
        padding: "var(--space-2)",
      }}
    >
      <motion.div
        role="button"
        tabIndex={0}
        onClick={() => onOpenLightbox(page)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpenLightbox(page);
          }
        }}
        aria-label={`${page.caption || page.alt} - Tap to enlarge`}
        whileHover={!reducedMotion ? { scale: 1.02 } : undefined}
        whileTap={!reducedMotion ? { scale: 0.98 } : undefined}
        style={{
          position: "relative",
          backgroundColor: "#FFFFFF",
          padding: "var(--space-3) var(--space-3) var(--space-5)",
          borderRadius: "var(--radius-sm)",
          boxShadow: "0 8px 24px rgba(89, 70, 56, 0.15)",
          maxWidth: "320px",
          width: "100%",
          cursor: "pointer",
          outline: "none",
          transform: "rotate(-1deg)",
          transition: "box-shadow 0.2s ease",
        }}
      >
        {/* Washi Tape Graphic */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: "-12px",
            left: "50%",
            transform: "translateX(-50%) rotate(2deg)",
            width: "80px",
            height: "22px",
            backgroundColor: "rgba(217, 169, 160, 0.65)",
            backdropFilter: "blur(1px)",
            boxShadow: "0 2px 4px rgba(0,0,0,0.06)",
            zIndex: 2,
          }}
        />

        {/* Photo Container */}
        <div
          style={{
            position: "relative",
            width: "100%",
            aspectRatio: "1 / 1",
            backgroundColor: "var(--beige)",
            borderRadius: "4px",
            overflow: "hidden",
          }}
        >
          <img
            src={page.src}
            alt={page.alt}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
            }}
          />
        </div>

        {/* Polaroid Caption */}
        {page.caption && (
          <p
            style={{
              fontFamily: "var(--font-hand)",
              fontSize: "20px",
              color: "var(--brown)",
              marginTop: "var(--space-3)",
              textAlign: "center",
              lineHeight: 1.25,
            }}
          >
            {page.caption}
          </p>
        )}
      </motion.div>
    </div>
  );
}

