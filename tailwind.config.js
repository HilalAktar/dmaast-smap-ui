/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  // hover: yalnizca fare varken; dokunmatikte dokunulan dugme boyali kaliyordu
  future: { hoverOnlyWhenSupported: true },
  // Koyu tema <html class="dark"> ile acilir (AccessibilityContext, src/theme/theme.ts).
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#e6f0fa',
          100: '#cce1f5',
          200: '#99c3eb',
          300: '#66a5e0',
          400: '#3387d6',
          500: '#0066b3',
          600: '#00528f',
          700: '#003d6b',
          800: '#002948',
          900: '#001424',
        },
        secondary: {
          50: '#e8f5f3',
          100: '#d1ebe7',
          200: '#a3d7cf',
          300: '#75c3b7',
          400: '#47af9f',
          500: '#2a9d8f',
          600: '#227e72',
          700: '#195e56',
          800: '#113f39',
          900: '#081f1d',
        },
        delivery: {
          light: '#dbeafe',
          DEFAULT: '#3b82f6',
          dark: '#1d4ed8',
        },
        cost: {
          light: '#fef3c7',
          DEFAULT: '#f59e0b',
          dark: '#b45309',
        },
        stock: {
          light: '#d1fae5',
          DEFAULT: '#10b981',
          dark: '#047857',
        },
        resource: {
          light: '#ede9fe',
          DEFAULT: '#8b5cf6',
          dark: '#6d28d9',
        },
        energy: {
          light: '#fce7f3',
          DEFAULT: '#ec4899',
          dark: '#be185d',
        },
        alert: {
          critical: '#ef4444',
          warning: '#f59e0b',
          info: '#3b82f6',
        },
        // Notr yuzey olcegi CSS degiskenlerinden okunur (src/index.css). Acik temadaki
        // degerler eski sabit renklerin aynisi; koyu temada olcek ters cevrilir.
        surface: {
          50: 'rgb(var(--surface-50) / <alpha-value>)',
          100: 'rgb(var(--surface-100) / <alpha-value>)',
          200: 'rgb(var(--surface-200) / <alpha-value>)',
          300: 'rgb(var(--surface-300) / <alpha-value>)',
          400: 'rgb(var(--surface-400) / <alpha-value>)',
          500: 'rgb(var(--surface-500) / <alpha-value>)',
          600: 'rgb(var(--surface-600) / <alpha-value>)',
          700: 'rgb(var(--surface-700) / <alpha-value>)',
          800: 'rgb(var(--surface-800) / <alpha-value>)',
          900: 'rgb(var(--surface-900) / <alpha-value>)',
        },
        // Temadan bagimsiz renkler: koyu temada da degismez.
        // ink: modal arka perdesi, tooltip, koyu dugmeler. paper: anahtar (toggle) topuzu.
        ink: {
          700: '#404040',
          800: '#262626',
          900: '#171717',
        },
        paper: '#ffffff',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
        'card-hover': '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
      },
    },
  },
  plugins: [],
};
