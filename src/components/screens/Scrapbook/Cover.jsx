// src/components/screens/Scrapbook/Cover.jsx
import { copy } from "../../../content";
import { t } from "../../../lib/interpolate";

export function Cover() {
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
        backgroundColor: "var(--beige)",
        borderRadius: "var(--radius-lg)",
        padding: "var(--space-6) var(--space-4)",
        boxShadow: "var(--shadow-soft)",
        border: "3px dashed var(--rose)",
        textAlign: "center",
        position: "relative",
      }}
    >
      {/* Decorative Ribbon Bow icon / ribbon accent */}
      <div
        aria-hidden="true"
        style={{
          width: "48px",
          height: "48px",
          borderRadius: "50%",
          backgroundColor: "var(--rose-strong)",
          color: "#FFFFFF",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "24px",
          marginBottom: "var(--space-4)",
          boxShadow: "0 4px 10px rgba(169, 100, 90, 0.3)",
        }}
      >
        ✦
      </div>

      <h2
        style={{
          fontFamily: "var(--font-heading)",
          fontSize: "30px",
          color: "var(--brown)",
          marginBottom: "var(--space-3)",
          lineHeight: 1.25,
        }}
      >
        {t(copy.scrapbook.cover.title)}
      </h2>

      <p
        style={{
          fontFamily: "var(--font-hand)",
          fontSize: "22px",
          color: "var(--rose-strong)",
          marginTop: "var(--space-1)",
        }}
      >
        {copy.scrapbook.cover.subtitle}
      </p>

      {/* Decorative Corner Stitching */}
      <div
        aria-hidden="true"
        style={{
          marginTop: "var(--space-5)",
          fontSize: "14px",
          letterSpacing: "4px",
          color: "var(--sage)",
        }}
      >
        ˗ˏˋ 📖 ˎˊ˗
      </div>
    </div>
  );
}

