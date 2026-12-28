/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  theme: {
    extend: {
      colors: {
        obsidian: {
          DEFAULT: '#09090B',
          900: '#09090B',
          800: '#101014',
          700: '#17171D',
          600: '#202029',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        glass: 'inset 0 1px 0 0 rgba(255, 255, 255, 0.08), 0 12px 40px -12px rgba(0, 0, 0, 0.65)',
        'glow-indigo': '0 0 28px -6px rgba(99, 102, 241, 0.45)',
        'glow-emerald': '0 0 28px -6px rgba(16, 185, 129, 0.45)',
        'glow-amber': '0 0 28px -6px rgba(245, 158, 11, 0.45)',
        'glow-rose': '0 0 28px -6px rgba(244, 63, 94, 0.45)',
      },
    },
  },
  plugins: [],
};
