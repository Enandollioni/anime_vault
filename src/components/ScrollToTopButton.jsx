import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotionConfig } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { TRANSITION_FAST } from '../utils/motionTokens';

export default function ScrollToTopButton() {
  const [visible, setVisible] = useState(false);
  const reduce = useReducedMotionConfig();

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 560);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 12, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.92 }}
          transition={reduce ? { duration: 0 } : TRANSITION_FAST}
          whileHover={{ y: -2 }}
          whileTap={{ opacity: 0.82 }}
          onClick={() => window.scrollTo({ top: 0, behavior: reduce ? 'instant' : 'smooth' })}
          aria-label="Наверх"
          title="Наверх"
          className="fixed bottom-20 sm:bottom-8 right-5 sm:right-8 z-40 w-10 h-10 rounded-full bg-surface-raised/95 backdrop-blur-md border border-hairline-strong shadow-card-hover flex items-center justify-center text-ink-secondary hover:text-accent hover:border-accent-border transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-border"
        >
          <ArrowUp className="w-4 h-4 stroke-[1.75]" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
