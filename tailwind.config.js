/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: '#0F2A4A',
        'navy-light': '#1E3F66',
        'navy-pale': '#E6ECF3',
        gold: '#C9A24C',
        'gold-light': '#E3C57E',
        'gold-dark': '#9A7A2E',
        cream: '#FBF8F1',
        'cream-2': '#F4EEE0',
      },
      fontFamily: {
        display: ['Georgia', 'serif'],
      },
    },
  },
  plugins: [],
}
