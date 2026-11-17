// src/components/screens/Mood.jsx
import { useJourney } from "../../state/useJourney";
import { copy } from "../../content";
import { Button } from "../Button";

export function Mood() {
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
        <h2 style={{ fontSize: "24px", marginBottom: "var(--space-4)" }}>
          {copy.mood.question}
        </h2>
        <p style={{ fontSize: "14px", color: "var(--sage)" }}>
          {copy.mood.privacy}
        </p>
      </div>

      <div style={{ marginTop: "auto" }}>
        <Button onClick={next}>{copy.mood.continueButton}</Button>
      </div>
    </div>
  );
}
