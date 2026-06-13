import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['Space Grotesk', 'sans-serif'],
        body: ['DM Sans', 'sans-serif'],
        mono: ['Space Mono', 'monospace'],
      },
      colors: {
        cream: {
          DEFAULT: '#FFFBF0',
          dark: '#F0EBD8',
        },
        brand: {
          yellow: '#FFD700',
          'yellow-dark': '#E6C200',
          black: '#0D0D0D',
          red: '#FF4747',
          'red-dark': '#D93030',
          blue: '#1A1AFF',
          'blue-light': '#E8E8FF',
        },
      },
      boxShadow: {
        'brutal-sm': '3px 3px 0px #0D0D0D',
        brutal: '4px 4px 0px #0D0D0D',
        'brutal-lg': '6px 6px 0px #0D0D0D',
        'brutal-xl': '8px 8px 0px #0D0D0D',
        'brutal-yellow': '4px 4px 0px #FFD700',
        'brutal-red': '4px 4px 0px #FF4747',
        'brutal-blue': '4px 4px 0px #1A1AFF',
      },
      borderWidth: {
        '3': '3px',
      },
    },
  },
  plugins: [],
}

export default config
