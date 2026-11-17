// src/components/screens/Finale.jsx
import { useJourney } from "../../state/useJourney";
import { copy } from "../../content";
import { t } from "../../lib/interpolate";
import { Button } from "../Button";

export function Finale() {
  const { resetJourney } = useJourney();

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
        <h1 style={{ fontSize: "32px", marginBottom: "var(--space-4)" }}>
          {t(copy.finale.greeting)}
        </h1>
        <p style={{ fontSize: "17px", color: "var(--brown)", lineHeight: 1.6 }}>
          {copy.finale.message}
        </p>
      </div>

      <div style={{ marginTop: "auto" }}>
        <Button onClick={resetJourney}>{copy.finale.replayButton}</Button>
      </div>
    </div>
  );
}
