'use client';

import * as React from 'react';

/**
 * Efek mengetik (typewriter) per karakter dengan spacer tak terlihat
 * agar posisi tombol di bawahnya tidak bergeser saat baris bertambah.
 */
export function TypewriterText({
  text,
  className = '',
  delayMs = 220,
  speedMs = 18,
}: {
  text: string;
  className?: string;
  delayMs?: number;
  speedMs?: number;
}) {
  const [visibleCount, setVisibleCount] = React.useState(text.length);
  const [showCursor, setShowCursor] = React.useState(false);

  React.useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !text) {
      setVisibleCount(text.length);
      setShowCursor(false);
      return;
    }

    setVisibleCount(0);
    setShowCursor(true);

    let intervalId: number | undefined;
    let hideCursorTimer: number | undefined;

    const startTimer = window.setTimeout(() => {
      let current = 0;
      intervalId = window.setInterval(() => {
        current += 1;
        setVisibleCount(current);
        if (current >= text.length) {
          if (intervalId !== undefined) window.clearInterval(intervalId);
          hideCursorTimer = window.setTimeout(() => {
            setShowCursor(false);
          }, 1200);
        }
      }, speedMs);
    }, delayMs);

    return () => {
      window.clearTimeout(startTimer);
      if (intervalId !== undefined) window.clearInterval(intervalId);
      if (hideCursorTimer !== undefined) window.clearTimeout(hideCursorTimer);
    };
  }, [text, delayMs, speedMs]);

  return (
    <p className={`relative ${className}`} aria-label={text}>
      <span className="invisible select-none" aria-hidden="true">
        {text}
      </span>
      <span className="absolute inset-0" aria-hidden="true">
        {text.slice(0, visibleCount)}
        {showCursor && (
          <span className="inline-block w-[2px] h-[1.05em] align-[-0.14em] bg-golden-yellow ml-0.5 animate-pulse" />
        )}
      </span>
    </p>
  );
}
