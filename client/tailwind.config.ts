import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        warmIvory: '#F8F5EF',
        cream: '#F1EADF',
        charcoal: '#24211E',
        darkBrown: '#33251D',
        mutedTaupe: '#8A7B6D',
        terracotta: '#A95732',
        borderCream: '#E5DDCF',
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'Cambria', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        subtle: '0 4px 20px -2px rgba(36, 33, 30, 0.05)',
        elevated: '0 12px 32px -4px rgba(36, 33, 30, 0.08)',
        modal: '0 24px 48px -8px rgba(36, 33, 30, 0.25)',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        marquee: 'marquee 40s linear infinite',
      },
      aspectRatio: {
        '16/10': '16 / 10',
        '9/16': '9 / 16',
        '4/3': '4 / 3',
      },
    },
  },
  plugins: [],
};
export default config;
