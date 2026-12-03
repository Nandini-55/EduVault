/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F7F8FC',
        surface: '#FFFFFF',
        lavender: {
          DEFAULT: '#6C63B5',
          dark: '#574FA0',
          light: '#A5A0D5',
          tint: '#F0EFF9',
        },
        navy: '#26334A',
        muted: '#727B8C',
        borderSoft: '#E8EAF1',
        softBlue: '#EAF0FA',
        softGreen: '#E5F0E9',
        softYellow: '#FFF1D9',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        card: '16px',
        pill: '14px',
      },
      boxShadow: {
        card: '0 2px 12px rgba(38, 51, 74, 0.04)',
        cardHover: '0 10px 28px rgba(38, 51, 74, 0.08)',
        glass: '0 8px 30px rgba(38, 51, 74, 0.06)',
      },
    },
  },
  plugins: [],
};
