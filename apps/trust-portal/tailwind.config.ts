import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        trust: {
          950: '#070B14',
          900: '#0C1524',
          800: '#101E33',
          700: '#172643',
          600: '#1E3055',
        },
        accent:  '#00C2FF',
        success: '#00E676',
        warning: '#FFB300',
        danger:  '#FF4444',
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
};
export default config;
