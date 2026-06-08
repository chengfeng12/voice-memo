/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Geist', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['Geist Mono', 'ui-monospace', 'SF Mono', 'monospace'],
      },
      colors: {
        // Accent: Celadon —克制青瓷色，仅用于主操作、聚焦、选中态
        accent: {
          50: '#f0fdf8',
          100: '#dcfcec',
          200: '#bbf7da',
          300: '#86efb4',
          400: '#4ade92',
          500: '#22c57e',
          600: '#16a363',
          700: '#15804d',
          800: '#166540',
          900: '#145338',
          950: '#052e1b',
        },
      },
      animation: {
        'pulse-recording': 'pulse-recording 1.2s ease-in-out infinite',
        'fade-in-up': 'fade-in-up 0.25s ease-out',
        'fade-in': 'fade-in 0.2s ease-out',
        'blink-cursor': 'blink-cursor 1s step-end infinite',
        'scale-in': 'scale-in 0.15s ease-out',
      },
      keyframes: {
        'pulse-recording': {
          '0%, 100%': { transform: 'scale(1)', opacity: '1' },
          '50%': { transform: 'scale(1.06)', opacity: '0.85' },
        },
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'blink-cursor': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
        'scale-in': {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
