/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Syne"', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        brand: {
          50:  '#fff0fb',
          100: '#ffe0f7',
          200: '#ffc1ef',
          300: '#ff93e3',
          400: '#ff54ce',
          500: '#ff1ab8',
          600: '#f000a0',
          700: '#cc0085',
          800: '#a8006d',
          900: '#8a005b',
          950: '#560035',
        },
        surface: {
          0:   '#0a0a0f',
          50:  '#0f0f18',
          100: '#14141f',
          200: '#1a1a2e',
          300: '#22223b',
          400: '#2d2d4a',
          500: '#3d3d5c',
        },
        neon: {
          pink:   '#ff1ab8',
          purple: '#a855f7',
          cyan:   '#06b6d4',
          yellow: '#fbbf24',
          green:  '#22c55e',
        },
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-gentle': 'bounceGentle 1s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'slide-up': 'slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-down': 'slideDown 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        'scale-in': 'scaleIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        'emoji-pop': 'emojiPop 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
      keyframes: {
        bounceGentle: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        glow: {
          from: { boxShadow: '0 0 20px rgba(255, 26, 184, 0.3)' },
          to:   { boxShadow: '0 0 40px rgba(255, 26, 184, 0.6), 0 0 80px rgba(255, 26, 184, 0.2)' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(20px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        slideDown: {
          from: { opacity: '0', transform: 'translateY(-20px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          from: { opacity: '0', transform: 'scale(0.9)' },
          to:   { opacity: '1', transform: 'scale(1)' },
        },
        emojiPop: {
          from: { transform: 'scale(0.6)', opacity: '0' },
          to:   { transform: 'scale(1)', opacity: '1' },
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'mesh-pink': 'radial-gradient(at 40% 20%, hsla(320,100%,70%,0.15) 0px, transparent 50%), radial-gradient(at 80% 0%, hsla(270,100%,70%,0.1) 0px, transparent 50%), radial-gradient(at 0% 50%, hsla(330,100%,60%,0.1) 0px, transparent 50%)',
      },
    },
  },
  plugins: [],
}
