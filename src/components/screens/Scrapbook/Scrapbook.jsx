// src/components/screens/Scrapbook/Scrapbook.jsx
import { useJourney } from "../../../state/useJourney";
import { copy } from "../../../content";
import { t } from "../../../lib/interpolate";
import { Button } from "../../Button";

export function Scrapbook() {
  const { next } = useJourney();

  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        textAlign: "center",
        paddingBlock: "var(--space-6)",
      }}
    >
      <div style={{ marginTop: "auto", marginBottom: "var(--space-6)" }}>
        <h2 style={{ fontSize: "28px", marginBottom: "var(--space-3)" }}>
          {t(copy.scrapbook.cover.title)}
        </h2>
        <p style={{ fontSize: "16px", color: "var(--sage)" }}>
          {copy.scrapbook.cover.subtitle}
        </p>
      </div>

      <div style={{ marginTop: "auto" }}>
        <Button onClick={next}>{copy.scrapbook.ui.continueButton}</Button>
      </div>
    </div>
  );
}
