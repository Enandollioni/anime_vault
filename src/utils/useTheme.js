import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

export default function useTheme(vaultMode) {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('anime-vault-theme') === 'paper' ? 'paper' : 'dark';
    } catch {
      return 'dark';
    }
  });
  // Synchronize root/body classes for theme (OLED Dark / Paper & Ink) and mode (Anime / Cinema)
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'paper') {
      root.classList.add('theme-paper');
    } else {
      root.classList.remove('theme-paper');
    }
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      meta.setAttribute('content', theme === 'paper' ? 'light' : 'dark');
    }
    try {
      localStorage.setItem('anime-vault-theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    document.body.classList.remove('mode-anime', 'mode-cinema');
    document.body.classList.add(vaultMode === 'cinema' ? 'mode-cinema' : 'mode-anime');
  }, [vaultMode]);

  const themeTransitionRef = useRef({ id: 0, vt: null, anim: null });

  const handleToggleTheme = useCallback((e) => {
    const nextTheme = theme === 'paper' ? 'dark' : 'paper';
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

    if (
      typeof document === 'undefined' ||
      !document.startViewTransition ||
      prefersReduced
    ) {
      setTheme(nextTheme);
      return;
    }

    // Abort any in-flight transition cleanly so stale callbacks cannot clobber classes
    const prev = themeTransitionRef.current;
    prev.anim?.cancel?.();
    prev.vt?.skipTransition?.();

    const id = prev.id + 1;
    const rect = e?.currentTarget?.getBoundingClientRect?.();
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const y = rect ? rect.top + rect.height / 2 : 0;
    const xPct = ((x / window.innerWidth) * 100).toFixed(2);
    const yPct = ((y / window.innerHeight) * 100).toFixed(2);

    const isReverse = nextTheme === 'dark';
    const root = document.documentElement;
    root.classList.add('theme-transitioning');
    root.classList.toggle('theme-transition-reverse', isReverse);

    const vt = document.startViewTransition(() => {
      flushSync(() => {
        setTheme(nextTheme);
      });
      root.classList.toggle('theme-paper', nextTheme === 'paper');
    });

    themeTransitionRef.current = { id, vt, anim: null };

    vt.ready
      .then(() => {
        if (themeTransitionRef.current.id !== id) return;
        const clipPath = [
          `circle(0% at ${xPct}% ${yPct}%)`,
          `circle(125% at ${xPct}% ${yPct}%)`,
        ];
        const anim = root.animate(
          {
            clipPath: isReverse ? [...clipPath].reverse() : clipPath,
          },
          {
            duration: isReverse ? 500 : 560,
            easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
            fill: 'forwards',
            pseudoElement: isReverse
              ? '::view-transition-old(root)'
              : '::view-transition-new(root)',
          }
        );
        themeTransitionRef.current.anim = anim;
      })
      .catch(() => {});

    vt.finished
      .catch(() => {})
      .finally(() => {
        if (themeTransitionRef.current.id === id) {
          themeTransitionRef.current.anim?.cancel?.();
          root.classList.remove('theme-transition-reverse', 'theme-transitioning');
        }
      });
  }, [theme]);


  return [theme, handleToggleTheme];
}
