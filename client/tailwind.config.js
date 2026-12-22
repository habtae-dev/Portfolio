/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#FAF9F6',
        paper: '#FFFFFF',
        stone: { 50: '#F6F4EF', 100: '#EFECE5', 200: '#E4E0D6', 300: '#CFCABD', 400: '#A8A294', 500: '#7C7769' },
        ink: { DEFAULT: '#111827', soft: '#374151', muted: '#5B6472' },
        hairline: '#E4E1DA',
        cobalt: { DEFAULT: '#2747D6', soft: '#E8ECFC', deep: '#1B33A3' },
        jade: { DEFAULT: '#0F8A5F', soft: '#E3F4EC' },
      },
      fontFamily: {
        display: ['Fraunces', '"Noto Serif Ethiopic"', 'Georgia', 'serif'],
        sans: ['"Hanken Grotesk"', '"Noto Sans Ethiopic"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(17,24,39,.04), 0 8px 24px -12px rgba(17,24,39,.10)',
        lift: '0 2px 4px rgba(17,24,39,.05), 0 24px 48px -20px rgba(17,24,39,.22)',
      },
      keyframes: {
        breathe: { '0%': { transform: 'scale(1)' }, '100%': { transform: 'scale(1.05)' } },
        sweep: { '0%,55%': { transform: 'translateX(-130%)' }, '100%': { transform: 'translateX(130%)' } },
        caret: { '0%,49%': { opacity: 1 }, '50%,100%': { opacity: 0 } },
      },
      animation: {
        breathe: 'breathe 10s ease-in-out infinite alternate',
        sweep: 'sweep 8s ease-in-out infinite',
        caret: 'caret 1s steps(1) infinite',
      },
    },
  },
  plugins: [],
};
