/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary:  { DEFAULT: '#0F3460', light: '#16213E', dark: '#0A2340' },
        accent:   { DEFAULT: '#E94560', light: '#FF6B84', dark: '#C4303F' },
        navy:     '#16213E',
        muted:    '#ADC8FF',
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
}
