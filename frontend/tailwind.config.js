/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50:  '#eef2ff',
          100: '#dce1ff',
          200: '#b7c4ff',
          300: '#8fa3ff',
          400: '#6680ff',
          500: '#3b5bfc',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
        surface: {
          DEFAULT:   '#f6fafe',
          low:       '#f0f4f8',
          container: '#eaeef2',
          high:      '#e4e9ed',
          highest:   '#dfe3e7',
          white:     '#ffffff',
        },
        ink: {
          DEFAULT: '#171c1f',
          muted:   '#434655',
          subtle:  '#747686',
        },
        border: {
          DEFAULT: '#c4c5d7',
          strong:  '#747686',
        },
        danger: {
          50:  '#ffdad6',
          100: '#ffb4ab',
          500: '#ba1a1a',
          600: '#93000a',
        },
      },
      fontFamily: {
        sans: ['Hanken Grotesk', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0px 4px 12px rgba(0, 0, 0, 0.05)',
        'card-lg': '0px 8px 24px rgba(0, 0, 0, 0.08)',
      },
    },
  },
  plugins: [],
};
