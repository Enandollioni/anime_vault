import React, { useEffect, useState } from 'react';
import { useReducedMotionConfig } from 'framer-motion';

export default function AnimatedNumber({ value, decimals = 0, duration = 360 }) {
  const target = Number(value) || 0;
  const [displayValue, setDisplayValue] = useState(target);
  const prefersReduced = useReducedMotionConfig();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (prefersReduced) {
      setDisplayValue(target);
      return;
    }

    let rafId = null;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Cubic ease-out matching editorial deceleration
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(target * eased);

      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setDisplayValue(target);
      }
    };

    setDisplayValue(0);
    rafId = requestAnimationFrame(step);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [target, duration, prefersReduced]);

  if (decimals > 0) {
    return <>{displayValue.toFixed(decimals)}</>;
  }

  return <>{Math.round(displayValue).toLocaleString('ru-RU')}</>;
}
