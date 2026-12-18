/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: 'var(--ink)', gray: 'var(--gray)', line: 'var(--line)', bg: 'var(--bg)', soft: 'var(--bg-soft)',
        butter: 'var(--butter)', sky: 'var(--sky)', 'butter-tint': 'var(--butter-tint)', 'sky-tint': 'var(--sky-tint)',
        'sky-deep': 'var(--sky-deep)', gold: 'var(--gold)', hidden: 'var(--hidden)', 'hidden-line': 'var(--hidden-line)', peeked: 'var(--peeked)',
      },
      fontFamily: { sans: ['Pretendard', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
};
