// src/components/screens/Welcome.jsx
import { useJourney } from "../../state/useJourney";
import { copy } from "../../content";
import { t } from "../../lib/interpolate";
import { Button } from "../Button";

export function Welcome() {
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
        <h1 style={{ fontSize: "32px", marginBottom: "var(--space-3)" }}>
          {t(copy.welcome.title)}
        </h1>
        <p style={{ fontSize: "18px", color: "var(--brown)", marginBottom: "var(--space-2)" }}>
          {copy.welcome.body}
        </p>
        <p style={{ fontSize: "15px", color: "var(--sage)" }}>
          {copy.welcome.subtext}
        </p>
      </div>

      <div style={{ marginTop: "auto" }}>
        <Button onClick={next}>{copy.welcome.startButton}</Button>
      </div>
    </div>
  );
}
