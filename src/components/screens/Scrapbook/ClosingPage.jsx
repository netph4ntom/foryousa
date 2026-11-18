// src/components/screens/Scrapbook/ClosingPage.jsx
import { copy } from "../../../content";
import { t } from "../../../lib/interpolate";

export function ClosingPage() {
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
      <div
        style={{
          position: "relative",
          backgroundColor: "#FFFFFF",
          padding: "var(--space-6) var(--space-5)",
          borderRadius: "var(--radius-md)",
          boxShadow: "0 8px 24px rgba(89, 70, 56, 0.12)",
          maxWidth: "340px",
          width: "100%",
          textAlign: "left",
          border: "1px solid var(--beige)",
        }}
      >
        {/* Decorative Header Stamp */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "var(--space-4)",
            borderBottom: "1px dashed var(--rose)",
            paddingBottom: "var(--space-2)",
          }}
        >
          <span style={{ fontSize: "14px", color: "var(--sage)", letterSpacing: "1px" }}>
            {copy.scrapbook.closing.header}
          </span>
          <span style={{ fontSize: "18px" }}>🌸</span>
        </div>

        {/* Message */}
        <p
          style={{
            fontFamily: "var(--font-hand)",
            fontSize: "23px",
            color: "var(--brown)",
            lineHeight: 1.5,
            marginBottom: "var(--space-5)",
            whiteSpace: "pre-line",
          }}
        >
          {copy.scrapbook.closing.message}
        </p>

        {/* Signature */}
        <div style={{ textAlign: "right", marginTop: "var(--space-4)" }}>
          <p
            style={{
              fontFamily: "var(--font-hand)",
              fontSize: "24px",
              fontWeight: "bold",
              color: "var(--rose-strong)",
            }}
          >
            {t(copy.scrapbook.closing.signature)}
          </p>
        </div>
      </div>
    </div>
  );
}

