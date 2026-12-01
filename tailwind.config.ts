import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        coal: '#050505', char: '#141414', slate2: '#1f1f1f', line: '#2c2c2c',
        bone: '#ece9e2', ash: '#8d8d8d', fog: '#b9b6b0',
      },
      fontFamily: {
        display: ['var(--font-display)', 'Impact', 'sans-serif'],
        sans: ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
export default config;
