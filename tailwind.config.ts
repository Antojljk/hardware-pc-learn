import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Palette HardwarePC — charte motion design (clair + bleu)
        bg: {
          DEFAULT: '#F5F5F5',
          soft: '#EBEBEB',
          card: '#FFFFFF',
          elev: '#FFFFFF',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          soft: '#F5F5F5',
        },
        border: {
          DEFAULT: '#E5E7EB',
          soft: '#F0F0F0',
        },
        accent: {
          DEFAULT: '#2563EB',
          soft: '#60A5FA',
          mute: '#93C5FD',
        },
        text: {
          DEFAULT: '#0A0A0A',
          soft: '#374151',
          mute: '#6B7280',
        },
        muted: '#6B7280',
        faint: '#9CA3AF',
        success: '#10B981',
        warning: '#F59E0B',
        danger: '#DC2626',
        brand: {
          blue: '#2563EB',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'Inter', 'system-ui', 'sans-serif'],
        body: ['var(--font-body)', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['var(--font-body)', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['var(--font-body)', 'Inter', 'system-ui', 'monospace'],
      },
      fontSize: {
        hero: ['clamp(2.5rem, 6vw, 5rem)', { lineHeight: '1.02', letterSpacing: '-0.02em' }],
        heading: ['clamp(1.75rem, 3.5vw, 3rem)', { lineHeight: '1.1', letterSpacing: '-0.02em' }],
        display: ['1.125rem', { lineHeight: '1.35', letterSpacing: '-0.01em' }],
      },
      boxShadow: {
        card: '0 4px 12px rgba(0, 0, 0, 0.08)',
        elev: '0 10px 24px rgba(0, 0, 0, 0.12)',
        ring: '0 0 0 1px #E5E7EB',
      },
      borderRadius: {
        DEFAULT: '16px',
        lg: '20px',
        xl: '24px',
      },
      transitionTimingFunction: {
        smooth: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};

export default config;
