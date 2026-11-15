import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#FFFFFF',
          secondary: '#F8FAFC',
        },
        brand: {
          primary: '#3563E9',
          secondary: '#14B8A6',
        },
        subject: {
          dsa: '#3563E9',
          os: '#14B8A6',
          oop: '#8B5CF6',
          cn: '#FF8A70',
        },
        accent: {
          DEFAULT: '#FF8A70',
        },
        highlight: {
          DEFAULT: '#EAF1FF',
        },
        status: {
          success: '#16A36A',
          warning: '#E9A23B',
        },
        text: {
          primary: '#202938',
          secondary: '#718096',
        },
        border: {
          default: '#E8EDF3',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          'Plus Jakarta Sans',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          '"Helvetica Neue"',
          'Arial',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};

export default config;
