/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#090b10',
        surface: '#0f1219',
        'surface-card': '#141822',
        'surface-raised': '#1b202d',
        'surface-card-hover': '#1b202d',
        'ink-primary': '#eef0f5',
        'ink-secondary': '#a3a9b8',
        'ink-muted': '#7a8296',
        hairline: 'rgba(238, 240, 245, 0.08)',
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
        serif: ['"Libre Bodoni"', 'Georgia', 'serif'],
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        'card-rest': '0 4px 16px -4px rgba(0, 0, 0, 0.45)',
        'card-hover': '0 12px 28px -6px rgba(0, 0, 0, 0.65)',
        'panel': '0 24px 64px -12px rgba(0, 0, 0, 0.8)',
        'inset-top': 'inset 0 1px 0 rgba(255, 255, 255, 0.08)',
      }
    },
  },
  plugins: [],
}
