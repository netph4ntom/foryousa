// src/state/useJourney.js
import { useContext } from "react";
import { JourneyContext } from "./journeyContextDef";

export function useJourney() {
  const context = useContext(JourneyContext);
  if (!context) {
    throw new Error("useJourney must be used within a JourneyProvider");
  }
  return context;
}
