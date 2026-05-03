/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,ts}"],
  theme: {
    extend: {
      colors: {
        'brand-dark': '#0f172a',    // Deep Slate for Sidebar
        'brand-primary': '#4f46e5', // Indigo
        'brand-success': '#10b981', // Emerald
        'brand-danger': '#f43f5e',  // Rose
        'brand-bg': '#f8fafc',      // Light Slate background
      },
      borderRadius: {
        '3xl': '1.5rem',
        '4xl': '2.5rem', // Extra rounded for modern look
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
        'premium': '0 20px 50px -12px rgba(0, 0, 0, 0.05)',
      }
    },
  },
  plugins: [],
}