/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#172B4D',
          50: '#F0F4F9',
          100: '#DCE4F0',
          200: '#B8C9E0',
          300: '#8BA6CC',
          400: '#5C7FA8',
          500: '#3B5B85',
          600: '#274269',
          700: '#172B4D',
          800: '#11203B',
          900: '#0B1528',
        },
        brand: {
          DEFAULT: '#2563EB',
          hover: '#1D4ED8',
          soft: '#EFF6FF',
        },
        surface: {
          bg: '#F8FAFC',
          card: '#FFFFFF',
          border: '#E2E8F0',
          muted: '#F1F5F9',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
      borderRadius: {
        card: '12px',
      },
      boxShadow: {
        soft: '0 1px 2px 0 rgba(15, 23, 42, 0.04), 0 1px 3px 0 rgba(15, 23, 42, 0.03)',
        card: '0 2px 8px -2px rgba(23, 43, 77, 0.06), 0 1px 3px -1px rgba(23, 43, 47, 0.04)',
        elevated: '0 12px 32px -8px rgba(23, 43, 77, 0.14), 0 4px 12px -2px rgba(23, 43, 77, 0.06)',
      },
    },
  },
  plugins: [],
};
