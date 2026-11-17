// src/components/screens/Scrapbook/Scrapbook.jsx
import { useState, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useJourney } from "../../../state/useJourney";
import { copy } from "../../../content";
import { config } from "../../../config";
import { t } from "../../../lib/interpolate";
import { useSwipe } from "../../../hooks/useSwipe";
import { useReducedMotion } from "../../../hooks/useReducedMotion";
import { Button } from "../../Button";
import { Cover } from "./Cover";
import { PhotoPage } from "./PhotoPage";
import { NotePage } from "./NotePage";
import { ClosingPage } from "./ClosingPage";
import { Lightbox } from "./Lightbox";

export function Scrapbook() {
  const { next: nextStage } = useJourney();
  const reducedMotion = useReducedMotion();

  // Combine cover, content pages, and closing page into a single sequence
  const pages = useMemo(() => {
    return [
      { type: "cover" },
      ...copy.scrapbook.pages,
      { type: "closing" },
    ];
  }, []);

  const totalPages = pages.length;
  const [currentPage, setCurrentPage] = useState(0);
  const [hasReachedEnd, setHasReachedEnd] = useState(false);
  const [activePhoto, setActivePhoto] = useState(null);

  // Detect 2-page desktop spread breakpoint (>= 900px)
  const [isDesktopSpread, setIsDesktopSpread] = useState(() => {
    if (typeof window === "undefined") return false;
    const bp = config.scrapbook?.spreadBreakpointPx || 900;
    return window.innerWidth >= bp;
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const bp = config.scrapbook?.spreadBreakpointPx || 900;
    const handleResize = () => {
      setIsDesktopSpread(window.innerWidth >= bp);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isAtEnd = isDesktopSpread
    ? currentPage >= totalPages - 2
    : currentPage >= totalPages - 1;

  const hasSeenClosing = hasReachedEnd || isAtEnd;

  const step = isDesktopSpread ? 2 : 1;

  const handleNextPage = useCallback(() => {
    setCurrentPage((prev) => {
      const nextP = Math.min(prev + step, totalPages - (isDesktopSpread ? 2 : 1));
      const reached = isDesktopSpread
        ? nextP >= totalPages - 2
        : nextP >= totalPages - 1;
      if (reached) {
        setHasReachedEnd(true);
      }
      return nextP;
    });
  }, [step, totalPages, isDesktopSpread]);

  const handlePrevPage = useCallback(() => {
    setCurrentPage((prev) => Math.max(prev - step, 0));
  }, [step]);

  // Touch Swipe for mobile
  const swipeHandlers = useSwipe({
    onSwipeLeft: handleNextPage,
    onSwipeRight: handlePrevPage,
  });

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (activePhoto) return; // Don't flip page if lightbox is open
      if (e.key === "ArrowRight") handleNextPage();
      if (e.key === "ArrowLeft") handlePrevPage();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleNextPage, handlePrevPage, activePhoto]);

  // Page renderer helper
  const renderPage = (pageItem) => {
    if (!pageItem) return null;
    switch (pageItem.type) {
      case "cover":
        return <Cover />;
      case "photo":
        return <PhotoPage page={pageItem} onOpenLightbox={setActivePhoto} />;
      case "note":
        return <NotePage page={pageItem} />;
      case "closing":
        return <ClosingPage />;
      default:
        return null;
    }
  };

  const isFirstPage = currentPage === 0;
  const isLastPage = isDesktopSpread
    ? currentPage >= totalPages - 2
    : currentPage >= totalPages - 1;

  // Page indicator text
  const indicatorText = isDesktopSpread
    ? `Pages ${currentPage + 1}-${Math.min(currentPage + 2, totalPages)} of ${totalPages}`
    : t(copy.scrapbook.ui.pageIndicator, {
        current: currentPage + 1,
        total: totalPages,
      });

  return (
    <div
      {...(!isDesktopSpread ? swipeHandlers : {})}
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        paddingBlock: "var(--space-2)",
        minHeight: "100%",
        width: "100%",
      }}
    >
      {/* Scrapbook Container */}
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
          maxWidth: isDesktopSpread ? "820px" : "var(--column-max)",
          marginInline: "auto",
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: 20 }
            }
            animate={{ opacity: 1, x: 0 }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, x: -20 }
            }
            transition={{ duration: 0.3 }}
            style={{
              width: "100%",
              display: "grid",
              gridTemplateColumns: isDesktopSpread ? "1fr 1fr" : "1fr",
              gap: isDesktopSpread ? "var(--space-5)" : "0",
              alignItems: "center",
            }}
          >
            <div>{renderPage(pages[currentPage])}</div>
            {isDesktopSpread && currentPage + 1 < totalPages && (
              <div>{renderPage(pages[currentPage + 1])}</div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation Controls & Pagination */}
      <div
        style={{
          marginTop: "var(--space-3)",
          display: "flex",
          flexDirection: "column",
          gap: "var(--space-2)",
          width: "100%",
          maxWidth: "340px",
          marginInline: "auto",
        }}
      >
        {/* Page Switcher Buttons & Indicator */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingInline: "var(--space-2)",
          }}
        >
          <button
            type="button"
            onClick={handlePrevPage}
            disabled={isFirstPage}
            aria-label={copy.scrapbook.ui.prev}
            style={{
              minHeight: "var(--tap-min)",
              minWidth: "44px",
              padding: "6px 12px",
              borderRadius: "var(--radius-sm)",
              backgroundColor: isFirstPage ? "transparent" : "var(--beige)",
              color: isFirstPage ? "var(--sage)" : "var(--brown)",
              cursor: isFirstPage ? "default" : "pointer",
              opacity: isFirstPage ? 0.4 : 1,
              fontWeight: "600",
              fontSize: "14px",
            }}
          >
            ← {copy.scrapbook.ui.prev}
          </button>

          <span
            style={{
              fontSize: "13px",
              color: "var(--sage)",
              fontWeight: "600",
            }}
          >
            {indicatorText}
          </span>

          <button
            type="button"
            onClick={handleNextPage}
            disabled={isLastPage}
            aria-label={copy.scrapbook.ui.next}
            style={{
              minHeight: "var(--tap-min)",
              minWidth: "44px",
              padding: "6px 12px",
              borderRadius: "var(--radius-sm)",
              backgroundColor: isLastPage ? "transparent" : "var(--beige)",
              color: isLastPage ? "var(--sage)" : "var(--brown)",
              cursor: isLastPage ? "default" : "pointer",
              opacity: isLastPage ? 0.4 : 1,
              fontWeight: "600",
              fontSize: "14px",
            }}
          >
            {copy.scrapbook.ui.next} →
          </button>
        </div>

        {/* Continue to Next Stage button (only active after seeing closing page) */}
        <div style={{ minHeight: "52px", display: "flex", alignItems: "center" }}>
          <AnimatePresence>
            {hasSeenClosing && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                style={{ width: "100%" }}
              >
                <Button onClick={nextStage}>
                  {copy.scrapbook.ui.continueButton}
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Polaroid Lightbox */}
      <Lightbox
        isOpen={Boolean(activePhoto)}
        photo={activePhoto}
        onClose={() => setActivePhoto(null)}
      />
    </div>
  );
}
