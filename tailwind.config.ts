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
          mute: '#4B5563',
        },
        muted: '#4B5563',
        faint: '#6B7280',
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
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      fontSize: {
        // Échelle de lecture : les plus petites tailles restent lisibles.
        xs: ['0.8125rem', { lineHeight: '1.15rem' }],   // 13px
        sm: ['0.9375rem', { lineHeight: '1.4rem' }],    // 15px
        base: ['1rem', { lineHeight: '1.6rem' }],       // 16px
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
