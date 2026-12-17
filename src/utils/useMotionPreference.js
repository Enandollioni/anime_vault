import { useEffect, useLayoutEffect, useState } from 'react';

const key = 'vault-motion';
const media = window.matchMedia('(prefers-reduced-motion: reduce)');

export default function useMotionPreference() {
  const [system, setSystem] = useState(media.matches);
  const [choice, setChoice] = useState(() => {
    try { return localStorage.getItem(key); }
    catch { return null; }
  });
  const reduce = choice === null ? system : choice === 'off';
  useEffect(() => {
    const sync = event => setSystem(event.matches);
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);
  useLayoutEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', reduce);
  }, [reduce]);

  function toggle() {
    // Returning to the device default also restores following future changes.
    const next = reduce !== system ? null : reduce ? 'on' : 'off';
    setChoice(next);
    try {
      if (next === null) localStorage.removeItem(key);
      else localStorage.setItem(key, next);
    } catch { /* The in-memory preference still works in private browsing. */ }
  }
  return [reduce, toggle];
}
