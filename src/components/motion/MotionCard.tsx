'use client';

import * as React from 'react';
import { motion } from 'motion/react';

/**
 * Konfigurasi animasi masuk dan hover bersama untuk seluruh card publik.
 */
export function buildCardMotionProps(index = 0, immediate = false, hoverY = -6) {
  const delay = Math.min(Math.max(index, 0) * 0.07, 0.35);

  return {
    initial: { opacity: 0, y: 22 },
    ...(immediate
      ? { animate: { opacity: 1, y: 0 } }
      : {
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.12 },
        }),
    transition: {
      duration: 0.45,
      delay,
      ease: [0.22, 1, 0.36, 1] as const,
    },
    whileHover: {
      y: hoverY,
      transition: { duration: 0.22, ease: 'easeOut' as const },
    },
  };
}

export function MotionCard({
  as = 'article',
  index = 0,
  immediate = false,
  hoverY = -6,
  className = '',
  children,
}: {
  as?: 'article' | 'div';
  index?: number;
  immediate?: boolean;
  hoverY?: number;
  className?: string;
  children: React.ReactNode;
}) {
  const motionProps = buildCardMotionProps(index, immediate, hoverY);

  if (as === 'div') {
    return (
      <motion.div className={className} {...motionProps}>
        {children}
      </motion.div>
    );
  }

  return (
    <motion.article className={className} {...motionProps}>
      {children}
    </motion.article>
  );
}

export function MotionButtonCard({
  index = 0,
  immediate = false,
  hoverY = -6,
  className = '',
  onClick,
  children,
}: {
  index?: number;
  immediate?: boolean;
  hoverY?: number;
  className?: string;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  const motionProps = buildCardMotionProps(index, immediate, hoverY);

  return (
    <motion.button
      type="button"
      onClick={onClick}
      className={className}
      whileTap={{ scale: 0.99 }}
      {...motionProps}
    >
      {children}
    </motion.button>
  );
}
