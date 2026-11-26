/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        black: '#050709',
        surface: '#0E1218',
        surfaceline: '#1A2029',
        blue: {
          DEFAULT: '#2B6CFF',
          glow: '#5B8CFF',
          dim: '#13306B',
        },
        paper: '#F3F5F9',
        muted: '#8A93A6',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(91,140,255,0.4), 0 0 40px -10px rgba(43,108,255,0.55)',
      },
      keyframes: {
        scan: {
          '0%': { transform: 'translateX(-120%)' },
          '100%': { transform: 'translateX(340%)' },
        },
      },
      animation: {
        scan: 'scan 1.1s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
