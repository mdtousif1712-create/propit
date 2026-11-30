/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          lime: '#B4F469',
          limeBright: '#C4F82A',
          limeMuted: '#95D94B',
          limeDark: '#65A30D',
          obsidian: '#070A06',
          surface: '#FFFFFF',
          surfaceElevated: '#F8FAF8',
          surfaceHighlight: '#F1F5F0',
          border: '#E2E8F0',
          borderSubtle: '#F1F5F9',
          borderGlow: 'rgba(180, 244, 105, 0.45)',
        },
        primary: {
          50: '#F7FEE7',
          100: '#ECFCCB',
          200: '#D9F99D',
          300: '#BEF264',
          400: '#B4F469', // Signature Electric Chartreuse
          500: '#A3E635',
          600: '#84CC16',
          700: '#65A30D',
          800: '#4D7C0F',
          900: '#365314',
          950: '#142007',
        },
        slate: {
          700: '#2A3A24',
          750: '#202E1B',
          800: '#192415',
          850: '#131B11',
          900: '#0E140C',
          950: '#070A06',
        },
        accent: {
          lime: '#B4F469',
          emerald: '#10B981',
          teal: '#14B8A6',
          cyan: '#06B6D4',
          amber: '#F59E0B',
          rose: '#F43F5E',
          purple: '#A855F7',
        }
      },
      fontFamily: {
        aubette: ['"Architype Aubette"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        'glow-lime': '0 0 24px rgba(180, 244, 105, 0.22)',
        'glow-lime-lg': '0 0 45px rgba(180, 244, 105, 0.35)',
        'bento': '0 4px 20px -2px rgba(0, 0, 0, 0.5), 0 0 1px 1px rgba(180, 244, 105, 0.08)',
        'bento-hover': '0 12px 30px -4px rgba(0, 0, 0, 0.7), 0 0 1px 1px rgba(180, 244, 105, 0.25)',
      }
    },
  },
  plugins: [],
}
