/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bank: {
          blue: '#2D5AF0',
          lightBlue: '#4A90E2',
          darkBlue: '#1A365D',
          gradientStart: '#4A90E2',
          gradientEnd: '#2D5AF0',
        }
      },
      borderRadius: {
        '3xl': '2rem',
      },
      boxShadow: {
        'soft': '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
      }
    },
  },
  plugins: [],
}
