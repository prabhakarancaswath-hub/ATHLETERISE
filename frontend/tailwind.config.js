/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        burgundy: '#8F1018',
        athleticred: '#C8202B',
        deepcrimson: '#680D17',
        gold: {
          DEFAULT: '#D9A62E',
          bright: '#F5C451',
          soft: '#FEF3D6',
        },
        ivory: '#FFF5E8',
        beige: '#F1E5D5',
        ink: '#25201D',
        muted: '#6E5B50',
      },
      fontFamily: {
        display: ['"Outfit"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        card: '0 2px 6px rgba(104, 13, 23, 0.05), 0 12px 26px -14px rgba(104, 13, 23, 0.14)',
        'card-hover': '0 4px 12px rgba(104, 13, 23, 0.08), 0 20px 36px -14px rgba(104, 13, 23, 0.22)',
        gold: '0 8px 22px -6px rgba(217, 166, 46, 0.55)',
        burgundy: '0 8px 22px -6px rgba(104, 13, 23, 0.45)',
      },
    },
  },
  plugins: [],
};
