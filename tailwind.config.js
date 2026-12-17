/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: 'rgb(var(--rgb-canvas) / <alpha-value>)',
        surface: 'rgb(var(--rgb-surface) / <alpha-value>)',
        'surface-card': 'rgb(var(--rgb-card) / <alpha-value>)',
        'surface-raised': 'rgb(var(--rgb-raised) / <alpha-value>)',
        'surface-card-hover': 'rgb(var(--rgb-raised) / <alpha-value>)',
        'ink-primary': 'rgb(var(--rgb-ink-primary) / <alpha-value>)',
        'ink-secondary': 'rgb(var(--rgb-ink-secondary) / <alpha-value>)',
        'ink-muted': 'rgb(var(--rgb-ink-muted) / <alpha-value>)',
        hairline: 'var(--border-hairline)',
        'hairline-strong': 'var(--border-hairline-strong)',
        accent: 'var(--accent-text)',
        'accent-solid': 'var(--accent)',
        'accent-soft': 'var(--accent-soft)',
        'accent-border': 'var(--accent-border)',
        gold: {
          DEFAULT: '#f59e0b',
          light: '#fbbf24',
          dark: '#d97706',
          glow: 'rgba(245, 158, 11, 0.2)'
        },
        tier: {
          's-plus': '#f59e0b',
          's': '#a855f7',
          'a': '#38bdf8',
          'b': '#34d399',
          'c': '#94a3b8',
          'df': '#f43f5e',
          'unrated': '#fb923c'
        }
      },
      fontFamily: {
        serif: ['"Lora Variable"', 'Georgia', 'serif'],
        sans: ['"Onest Variable"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"Onest Variable"', 'monospace'],
      },
      boxShadow: {
        'card-rest': 'var(--shadow-card-rest)',
        'card-hover': 'var(--shadow-card-hover)',
        'panel': 'var(--shadow-panel)',
        'inset-top': 'var(--shadow-inset-top)',
      }
    },
  },
  plugins: [],
}
