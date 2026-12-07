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
        obsidian: '#070606',
        velvet: '#12100E',
        atelier: '#1B1714',
        gold: {
          DEFAULT: '#D4A853',
          bright: '#E8C57B',
          antique: '#9A7228',
          deep: '#6E4F1A',
        },
        ivory: '#F5EFE6',
        sand: '#A89A87',
      },
      fontFamily: {
        serif: ['var(--font-cormorant)', 'var(--font-amiri)', 'Georgia', 'serif'],
        sans: ['var(--font-jakarta)', 'var(--font-cairo)', 'system-ui', 'sans-serif'],
        arabic: ['var(--font-amiri)', 'var(--font-cairo)', 'serif'],
      },
    },
  },
  plugins: [],
};

export default config;
