'use client';

import * as React from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export interface HeadingSegment {
  text: string;
  className?: string;
}

/**
 * Menampilkan judul (h1/h2/h3) yang muncul per kata menggunakan GSAP + ScrollTrigger.
 * Mendukung teks biasa maupun array segmen agar kata tertentu dapat diberi warna/badge khusus.
 */
export function SplitWordHeading({
  as: Tag = 'h2',
  text,
  segments,
  className = '',
  immediate = false,
  stagger = 0.045,
}: {
  as?: 'h1' | 'h2' | 'h3';
  text?: string;
  segments?: HeadingSegment[];
  className?: string;
  immediate?: boolean;
  stagger?: number;
}) {
  const containerRef = React.useRef<HTMLHeadingElement | null>(null);

  const resolvedSegments: HeadingSegment[] = React.useMemo(() => {
    if (segments && segments.length > 0) return segments;
    if (text) return [{ text }];
    return [];
  }, [segments, text]);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const words = el.querySelectorAll<HTMLElement>('.gsap-split-word');
      if (words.length === 0) return;

      gsap.from(words, {
        yPercent: 105,
        opacity: 0,
        duration: 0.65,
        ease: 'power3.out',
        stagger,
        clearProps: 'transform,opacity',
        ...(immediate
          ? { delay: 0.06 }
          : {
              scrollTrigger: {
                trigger: el,
                start: 'top 88%',
                once: true,
              },
            }),
      });
    }, el);

    return () => {
      ctx.revert();
    };
  }, [immediate, stagger, resolvedSegments]);

  return (
    <Tag ref={containerRef} className={className}>
      {resolvedSegments.map((seg, segIdx) => {
        const words = seg.text.trim().split(/\s+/).filter(Boolean);
        return (
          <React.Fragment key={`${segIdx}-${seg.text}`}>
            {segIdx > 0 && ' '}
            {seg.className ? (
              <span className={seg.className}>
                {words.map((word, wIdx) => (
                  <React.Fragment key={`${segIdx}-${wIdx}-${word}`}>
                    {wIdx > 0 && ' '}
                    <span className="inline-block overflow-hidden align-top">
                      <span className="gsap-split-word inline-block will-change-transform">
                        {word}
                      </span>
                    </span>
                  </React.Fragment>
                ))}
              </span>
            ) : (
              words.map((word, wIdx) => (
                <React.Fragment key={`${segIdx}-${wIdx}-${word}`}>
                  {wIdx > 0 && ' '}
                  <span className="inline-block overflow-hidden align-top">
                    <span className="gsap-split-word inline-block will-change-transform">
                      {word}
                    </span>
                  </span>
                </React.Fragment>
              ))
            )}
          </React.Fragment>
        );
      })}
    </Tag>
  );
}
