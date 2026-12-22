"use client";

import { useEffect, useState } from "react";

export const MODAL_ANIMATION_DURATION_MS = 220;

/**
 * Keeps a modal mounted long enough to play its closing animation.
 * `shouldRender` stays true while `isClosing` is true, then flips to false.
 */
export function useModalPresence(
  isOpen: boolean,
  durationMs: number = MODAL_ANIMATION_DURATION_MS,
) {
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isClosing, setIsClosing] = useState(false);

  // State transitions are derived during render (React's recommended pattern for
  // adjusting state on prop change); the effect below only owns the close timer.
  if (isOpen && (!shouldRender || isClosing)) {
    setShouldRender(true);
    setIsClosing(false);
  }

  if (!isOpen && shouldRender && !isClosing) {
    setIsClosing(true);
  }

  useEffect(() => {
    if (!isClosing) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setShouldRender(false);
      setIsClosing(false);
    }, durationMs);

    return () => window.clearTimeout(timeoutId);
  }, [isClosing, durationMs]);

  return { shouldRender, isClosing };
}

/** Overlay and panel classes that reuse the shared modal keyframes in globals.css. */
export function getModalAnimationClasses(isClosing: boolean) {
  return {
    overlay: isClosing
      ? "animate-[pengumuman-modal-overlay-out_220ms_ease_forwards] motion-reduce:animate-none"
      : "animate-[pengumuman-modal-overlay-in_220ms_ease_forwards] motion-reduce:animate-none",
    panel: isClosing
      ? "animate-[pengumuman-modal-panel-out_220ms_cubic-bezier(0.22,1,0.36,1)_forwards] motion-reduce:animate-none"
      : "animate-[pengumuman-modal-panel-in_220ms_cubic-bezier(0.22,1,0.36,1)_forwards] motion-reduce:animate-none",
  };
}
