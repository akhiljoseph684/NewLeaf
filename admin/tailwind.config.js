/**
 * Tailwind CSS configuration
 */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/**/*.{js,ts,jsx,tsx,mdx}'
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
    },
  },
  plugins: [],
};