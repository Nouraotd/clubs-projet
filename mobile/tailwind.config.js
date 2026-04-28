/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        background: {
          light: '#ffffff',
          dark: '#1a1a1a',
        },
        foreground: {
          light: '#1a1a1a',
          dark: '#fafafa',
        },
        card: {
          light: '#ffffff',
          dark: '#1a1a1a',
        },
        primary: {
          light: '#1a1a1a',
          dark: '#fafafa',
        },
        secondary: {
          light: '#f5f5f5',
          dark: '#404040',
        },
        muted: {
          light: '#f5f5f5',
          dark: '#404040',
        },
        'muted-foreground': {
          light: '#737373',
          dark: '#a3a3a3',
        },
        border: {
          light: '#e5e5e5',
          dark: '#404040',
        },
      },
    },
  },
  plugins: [],
};
