/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'bg-primary': '#1a1a2e',
        'bg-secondary': '#16213e',
        'bg-tertiary': '#0f3460',
        'accent-primary': '#e94560',
        'accent-secondary': '#00d9ff',
        'text-primary': '#ffffff',
        'text-secondary': '#a0a0a0',
        'success': '#00c853',
        'warning': '#ffd600',
      },
    },
  },
  plugins: [],
}
