// src/components/ProgressDots.jsx
import { useJourney } from "../state/useJourney";

export function ProgressDots() {
  const { state, activeStages } = useJourney();
  const currentStage = state.stage;

  // Find index in active stages
  const currentIndex = activeStages.indexOf(currentStage);
  const currentStepNumber = currentIndex !== -1 ? currentIndex + 1 : 1;
  const totalSteps = activeStages.length;

  return (
    <nav
      aria-label={`Journey progress, step ${currentStepNumber} of ${totalSteps}`}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "var(--space-2)",
        padding: "var(--space-2)",
      }}
    >
      {activeStages.map((stageNum) => {
        const isCurrent = stageNum === currentStage;
        const isCompleted = stageNum < currentStage;

        return (
          <span
            key={stageNum}
            aria-current={isCurrent ? "step" : undefined}
            style={{
              display: "inline-block",
              width: isCurrent ? "18px" : "8px",
              height: "8px",
              borderRadius: "4px",
              backgroundColor: isCurrent
                ? "var(--rose-strong)"
                : isCompleted
                  ? "var(--rose)"
                  : "var(--beige)",
              transition: "all 0.3s ease",
            }}
          />
        );
      })}
    </nav>
  );
}
