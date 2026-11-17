// src/components/screens/HiddenCat.jsx
import { useJourney } from "../../state/useJourney";
import { copy } from "../../content";
import { Button } from "../Button";

export function HiddenCat() {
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
        <h2 style={{ fontSize: "24px", marginBottom: "var(--space-3)" }}>
          {copy.game.title}
        </h2>
        <p style={{ fontSize: "16px", color: "var(--sage)" }}>
          {copy.game.subtitle}
        </p>
      </div>

      <div style={{ marginTop: "auto" }}>
        <Button onClick={next}>{copy.game.continueButton}</Button>
      </div>
    </div>
  );
}
