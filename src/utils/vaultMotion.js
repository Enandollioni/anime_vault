import { useLayoutEffect, useRef } from 'react';
import { animate, cubicBezier, stagger } from 'animejs';
import { useReducedMotionConfig } from 'framer-motion';
import { EASE_EDITORIAL } from './motionTokens';

const ease = cubicBezier(...EASE_EDITORIAL);

// Keep the controls mounted while the previous title leaves. The latest
// direction also reaches the outgoing child through AnimatePresence.custom.
export const turn = {
  enter: direction => ({ opacity: 0, x: direction * 22 }),
  visible: { opacity: 1, x: 0, transition: { duration: .27, ease: EASE_EDITORIAL } },
  leave: direction => ({
    opacity: 0, x: -direction * 14, transition: { duration: .115, ease: [.4, 0, .8, .4] },
  }),
};

export const page = {
  enter: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: .28, ease: EASE_EDITORIAL } },
  leave: { opacity: 0, y: -8, transition: { duration: .12, ease: EASE_EDITORIAL } },
};

export function useSwipe(step) {
  const start = useRef(null);
  return {
    onTouchStart(event) {
      const point = event.touches[0];
      const atEdge = point.clientX < 18 || point.clientX > window.innerWidth - 18;
      start.current = event.touches.length === 1 && !atEdge ? point : null;
    },
    onTouchCancel() {
      start.current = null;
    },
    onTouchEnd(event) {
      const origin = start.current;
      start.current = null;
      if (!origin || window.getSelection()?.toString()) return;
      const end = event.changedTouches[0];
      const dx = end.clientX - origin.clientX;
      const dy = end.clientY - origin.clientY;
      if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.6)) step(dx < 0 ? 1 : -1);
    },
  };
}

// One observer per result set, one animation per visible batch. No timers
// or persistent animation layers for the hundreds of offscreen posters.
export function useCatalogMotion(view, resultsKey, query) {
  const root = useRef(null);
  const reduce = useReducedMotionConfig();
  const lastQuery = useRef(query);

  useLayoutEffect(() => {
    const typing = query !== lastQuery.current;
    lastQuery.current = query;
    if (reduce) return;
    const cards = root.current.querySelectorAll('[data-catalog-item]');
    const running = new Set();
    let disposed = false;

    function reveal(batch) {
      if (!batch.length || disposed) return;
      const rows = view === 'list';
      const duration = typing ? 145 : rows ? 245 : 345;
      const step = Math.min(rows ? 16 : 28, 155 / Math.max(1, batch.length - 1));
      for (const node of batch) node.removeAttribute('data-waiting');
      const wave = animate(batch, {
        opacity: [typing ? .5 : 0, 1],
        ...(rows ? { x: [typing ? 4 : 14, 0] } : { y: [typing ? 5 : 20, 0], scale: [typing ? .99 : .963, 1] }),
        duration, ease, delay: typing ? 0 : stagger(step),
        onComplete(self) {
          running.delete(self);
          self.revert();
        },
      });
      running.add(wave);
    }

    let observer;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(entries => {
        const batch = [];
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.unobserve(entry.target);
          batch.push(entry.target);
        }
        reveal(batch);
      });
      for (const node of cards) {
        if (!typing) node.setAttribute('data-waiting', '');
        observer.observe(node);
      }
    } else {
      reveal(Array.from(cards).slice(0, 24));
    }
    return () => {
      disposed = true;
      observer?.disconnect();
      for (const wave of running) wave.revert();
      for (const node of cards) node.removeAttribute('data-waiting');
    };
  }, [view, resultsKey, query, reduce]);
  return root;
}

// The copy lives in the dialog's top layer, outside its scrolling article.
// Both endpoints are measured in viewport coordinates, even mid-scroll.
export function flyCover(dialog, origin, returning, onLand) {
  const cover = dialog.querySelector('[data-reader-cover]');
  const image = cover?.querySelector('img');
  if (!image || !origin?.width) return;
  const dest = cover.getBoundingClientRect();
  if (!dest.width || !dest.height) return;
  if (returning && (origin.right > window.innerWidth || origin.top > window.innerHeight)) return;
  const copy = image.cloneNode();
  copy.className = 'cover-flight';
  copy.setAttribute('aria-hidden', 'true');
  Object.assign(copy.style, {
    left: dest.left + 'px', top: dest.top + 'px',
    width: dest.width + 'px', height: dest.height + 'px',
  });
  dialog.append(copy);
  cover.style.visibility = 'hidden';
  function cleanup() {
    cover.style.removeProperty('visibility');
    copy.remove();
    window.removeEventListener('resize', cancel);
  }
  function cancel() {
    flight.cancel();
    cleanup();
  }
  const travel = (delta, end = 0) => returning ? [end, delta] : [delta, end];
  const flight = animate(copy, {
    x: travel(origin.left - dest.left + (origin.width - dest.width) / 2),
    y: travel(origin.top - dest.top + (origin.height - dest.height) / 2),
    scale: travel(origin.width / dest.width, 1),
    duration: returning ? 230 : 405,
    ease: cubicBezier(.2, .78, .18, 1),
    onComplete() {
      cleanup();
      if (!returning) onLand();
    },
  });
  window.addEventListener('resize', cancel);
  return cancel;
}
