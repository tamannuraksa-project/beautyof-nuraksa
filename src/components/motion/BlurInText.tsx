'use client';

import { motion } from 'motion/react';

/**
 * Efek masuk teks dengan blur bertahap hingga menjadi tajam (blur-in).
 */
export function BlurInText({
  text,
  className = '',
  delay = 0.05,
  duration = 0.7,
}: {
  text: string;
  className?: string;
  delay?: number;
  duration?: number;
}) {
  return (
    <motion.p
      initial={{ opacity: 0, filter: 'blur(10px)', y: 6 }}
      animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
      transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {text}
    </motion.p>
  );
}
