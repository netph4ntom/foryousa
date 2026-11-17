// src/components/screens/Guestbook.jsx
import { useJourney } from "../../state/useJourney";
import { copy } from "../../content";
import { Button } from "../Button";

export function Guestbook() {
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
        <h2 style={{ fontSize: "26px", marginBottom: "var(--space-3)" }}>
          {copy.guestbook.title}
        </h2>
        <p style={{ fontSize: "16px", color: "var(--brown)", marginBottom: "var(--space-2)" }}>
          {copy.guestbook.subtitle}
        </p>
        <p style={{ fontSize: "14px", color: "var(--sage)" }}>
          {copy.guestbook.privacy}
        </p>
      </div>

      <div style={{ marginTop: "auto" }}>
        <Button onClick={next}>{copy.guestbook.continueButton}</Button>
      </div>
    </div>
  );
}
