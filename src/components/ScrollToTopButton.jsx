import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { TRANSITION_FAST } from '../utils/motionTokens';

export default function ScrollToTopButton({ vaultMode = 'anime' }) {
  const [visible, setVisible] = useState(false);
  const isCinema = vaultMode === 'cinema';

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
          transition={TRANSITION_FAST}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Наверх"
          title="Наверх"
          className={`fixed bottom-6 right-6 z-40 w-10 h-10 rounded-full bg-surface-raised/90 backdrop-blur-md border border-hairline shadow-card-hover flex items-center justify-center text-ink-secondary transition-colors duration-150 cursor-pointer ${
            isCinema
              ? 'hover:text-sky-300 hover:border-sky-400/45'
              : 'hover:text-amber-300 hover:border-amber-400/45'
          }`}
        >
          <ArrowUp className="w-4 h-4 stroke-[1.75]" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
