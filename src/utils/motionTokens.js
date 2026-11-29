// Precision motion tokens inspired by anime.js v4 & unslop motion guidelines
// Single easing curve across the interface, compositor-only properties (transform, opacity).

export const EASE_EDITORIAL = [0.22, 1, 0.36, 1];

export const DURATION_FAST = 0.15;
export const DURATION_MENU = 0.2;
export const DURATION_ENTER = 0.34;
export const STAGGER_STEP = 0.04;
export const STAGGER_MAX_ITEMS = 6;

export const TRANSITION_FAST = {
  duration: DURATION_FAST,
  ease: EASE_EDITORIAL,
};

export const TRANSITION_MENU = {
  duration: DURATION_MENU,
  ease: EASE_EDITORIAL,
};

export const TRANSITION_ENTER = {
  duration: DURATION_ENTER,
  ease: EASE_EDITORIAL,
};

export const TRANSITION_LAYOUT = {
  duration: 0.3,
  ease: EASE_EDITORIAL,
};
