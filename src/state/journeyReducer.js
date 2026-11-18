// src/state/journeyReducer.js
import { config } from "../config.js";
import { saveStage, clearSavedProgress, loadSavedProgress } from "../lib/storage.js";

export function getNextStage(currentStage) {
  if (currentStage >= 8) return 8;
  if (currentStage === 5 && !config.features?.curiosity) {
    return 7;
  }
  return currentStage + 1;
}

export function getPrevStage(currentStage) {
  if (currentStage <= 1) return 1;
  // Back navigation is not permitted from stage 3 (game) or stage 8 (finale)
  if (currentStage === 3 || currentStage === 8) return currentStage;

  if (currentStage === 7 && !config.features?.curiosity) {
    return 5;
  }
  return currentStage - 1;
}

export function isBackAllowed(stage) {
  if (stage === 1 || stage === 3 || stage === 8) return false;
  if (stage === 6 && !config.features?.curiosity) return false;
  return [2, 4, 5, 6, 7].includes(stage);
}

export function getActiveStages() {
  const all = [1, 2, 3, 4, 5, 6, 7, 8];
  if (!config.features?.curiosity) {
    return all.filter((s) => s !== 6);
  }
  return all;
}

export function getInitialState() {
  const saved = loadSavedProgress();
  let initialStage = saved.stage || 1;

  if (initialStage === 6 && !config.features?.curiosity) {
    initialStage = 7;
  }

  return {
    stage: initialStage,
    sessionId: saved.sessionId || null,
    isReplay: false,
    answers: {},
    gameAttempts: 0,
    hintUsed: false,
  };
}

export function journeyReducer(state, action) {
  switch (action.type) {
    case "NEXT": {
      const nextStage = getNextStage(state.stage);
      if (nextStage !== state.stage) {
        saveStage(nextStage);
      }
      return {
        ...state,
        stage: nextStage,
      };
    }

    case "BACK": {
      if (!isBackAllowed(state.stage)) return state;
      const prevStage = getPrevStage(state.stage);
      if (prevStage !== state.stage) {
        saveStage(prevStage);
      }
      return {
        ...state,
        stage: prevStage,
      };
    }

    case "GO_TO_STAGE": {
      const target = action.payload;
      if (typeof target === "number" && target >= 1 && target <= 8) {
        saveStage(target);
        return { ...state, stage: target };
      }
      return state;
    }

    case "SET_SESSION": {
      return {
        ...state,
        sessionId: action.payload.sessionId,
        isReplay: !!action.payload.isReplay,
      };
    }

    case "ANSWER": {
      const { questionType, answer } = action.payload;
      return {
        ...state,
        answers: {
          ...state.answers,
          [questionType]: answer,
        },
      };
    }

    case "GAME_MISS": {
      return {
        ...state,
        gameAttempts: state.gameAttempts + 1,
      };
    }

    case "GAME_FOUND": {
      return {
        ...state,
      };
    }

    case "SET_HINT_USED": {
      return {
        ...state,
        hintUsed: true,
      };
    }

    case "RESET": {
      clearSavedProgress();
      return {
        ...state,
        stage: 1,
        sessionId: null,
        isReplay: true,
        answers: {},
        gameAttempts: 0,
        hintUsed: false,
      };
    }

    default:
      return state;
  }
}
