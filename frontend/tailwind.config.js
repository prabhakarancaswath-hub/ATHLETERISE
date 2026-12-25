/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#050914',
          900: '#070D19',
          850: '#0B1324',
          800: '#101A30',
          700: '#182542',
          600: '#223359',
        },
        electric: {
          400: '#60A5FA',
          500: '#2563EB',
          600: '#1D4ED8',
          cyan: '#38BDF8',
        },
        pulse: {
          400: '#4ADE80',
          500: '#10B981',
          600: '#059669',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      backgroundImage: {
        'grid-dark':
          'linear-gradient(to right, rgba(56, 189, 248, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(56, 189, 248, 0.04) 1px, transparent 1px)',
      },
      boxShadow: {
        glow: '0 0 32px -6px rgba(37, 99, 235, 0.35)',
        'glow-green': '0 0 32px -6px rgba(16, 185, 129, 0.32)',
      },
    },
  },
  plugins: [],
};
