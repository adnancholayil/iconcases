/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,jsx,mdx}',
    './src/components/**/*.{js,jsx,mdx}',
    './src/app/**/*.{js,jsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: 'var(--color-forest, #123123)',
          deep: '#0e261b',
          light: 'var(--color-forest-light, #1b4733)',
          muted: '#295843',
        },
        sage: {
          DEFAULT: 'var(--color-sage, #7c8769)',
          soft: 'var(--color-newsletter-bg, #7b927a)',
          pale: '#dce5d9',
          wash: '#eef2ec',
        },
        limepill: {
          DEFAULT: 'var(--color-limepill, #e7f991)',
          hover: '#d9ee78',
        },
        surface: {
          DEFAULT: '#ffffff',
          card: 'var(--color-card-bg, #f4f4f4)',
          soft: '#f7f7f5',
          border: '#e5e6e3',
        },
        badge: {
          sale: 'var(--color-sale-badge, #b94a3e)',
          best: 'var(--color-best-badge, #789278)',
        },
      },
      fontFamily: {
        serif: ['var(--font-instrument-serif)', 'Georgia', 'serif'],
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        sheet: '28px',
      },
      boxShadow: {
        nav: '0 12px 32px -12px rgba(10, 28, 19, 0.35)',
        soft: '0 8px 30px -12px rgba(18, 49, 35, 0.08)',
      },
    },
  },
  plugins: [],
};
