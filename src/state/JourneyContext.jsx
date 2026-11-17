// src/state/JourneyContext.jsx
import { useReducer, useMemo, useEffect } from "react";
import { JourneyContext } from "./journeyContextDef";
import {
  journeyReducer,
  getInitialState,
  isBackAllowed,
  getActiveStages,
} from "./journeyReducer";
import { reportProgress } from "../lib/session";

export function JourneyProvider({ children }) {
  const [state, dispatch] = useReducer(journeyReducer, undefined, getInitialState);

  const canGoBack = useMemo(() => isBackAllowed(state.stage), [state.stage]);
  const activeStages = useMemo(() => getActiveStages(), []);

  // Report progress to Supabase when stage changes
  useEffect(() => {
    if (state.sessionId) {
      reportProgress({
        sessionId: state.sessionId,
        stage: state.stage,
        attempts: state.gameAttempts,
        hint: state.hintUsed,
        completed: state.stage === 8,
      });
    }
  }, [state.sessionId, state.stage, state.gameAttempts, state.hintUsed]);

  const value = useMemo(
    () => ({
      state,
      dispatch,
      canGoBack,
      activeStages,
      next: () => dispatch({ type: "NEXT" }),
      back: () => dispatch({ type: "BACK" }),
      goToStage: (stage) => dispatch({ type: "GO_TO_STAGE", payload: stage }),
      setSession: ({ sessionId, isReplay }) =>
        dispatch({
          type: "SET_SESSION",
          payload: { sessionId, isReplay },
        }),
      answer: (questionType, ans) =>
        dispatch({ type: "ANSWER", payload: { questionType, answer: ans } }),
      gameMiss: () => dispatch({ type: "GAME_MISS" }),
      gameFound: () => dispatch({ type: "GAME_FOUND" }),
      setHintUsed: () => dispatch({ type: "SET_HINT_USED" }),
      resetJourney: () => dispatch({ type: "RESET" }),
    }),
    [state, canGoBack, activeStages],
  );

  return (
    <JourneyContext.Provider value={value}>{children}</JourneyContext.Provider>
  );
}
