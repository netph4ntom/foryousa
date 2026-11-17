// src/hooks/useSwipe.js
import { useRef, useCallback } from "react";

export function useSwipe({ onSwipeLeft, onSwipeRight, threshold = 40 } = {}) {
  const touchStartCoords = useRef({ x: 0, y: 0 });
  const touchEndCoords = useRef({ x: 0, y: 0 });

  const onTouchStart = useCallback((e) => {
    if (!e.targetTouches || e.targetTouches.length === 0) return;
    touchStartCoords.current = {
      x: e.targetTouches[0].clientX,
      y: e.targetTouches[0].clientY,
    };
    touchEndCoords.current = {
      x: e.targetTouches[0].clientX,
      y: e.targetTouches[0].clientY,
    };
  }, []);

  const onTouchMove = useCallback((e) => {
    if (!e.targetTouches || e.targetTouches.length === 0) return;
    touchEndCoords.current = {
      x: e.targetTouches[0].clientX,
      y: e.targetTouches[0].clientY,
    };
  }, []);

  const onTouchEnd = useCallback(() => {
    const deltaX = touchStartCoords.current.x - touchEndCoords.current.x;
    const deltaY = touchStartCoords.current.y - touchEndCoords.current.y;

    // Only handle if horizontal movement is dominant
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > threshold) {
      if (deltaX > 0) {
        // Swiped Left -> go to Next
        if (onSwipeLeft) onSwipeLeft();
      } else {
        // Swiped Right -> go to Previous
        if (onSwipeRight) onSwipeRight();
      }
    }
  }, [onSwipeLeft, onSwipeRight, threshold]);

  return {
    onTouchStart,
    onTouchMove,
    onTouchEnd,
  };
}

