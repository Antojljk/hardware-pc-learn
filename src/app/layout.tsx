import type { Metadata } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { CookieConsent } from '@/components/CookieConsent';
import Script from 'next/script';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

// URL canonique de production — utilisée comme base pour canonical, OG et sitemap.
const SITE_URL = 'https://hardware-pc-learn.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'HardwarePC — Devenir technicien SAV en 12 semaines',
    template: '%s · HardwarePC',
  },
  description:
    'Parcours guidé de 12 semaines pour devenir technicien SAV PC : cours, diagnostics, études de cas, examens blancs et mises en situation client.',
  applicationName: 'HardwarePC',
  alternates: {
    canonical: '/',
  },
  verification: {
    google: 'gsvZFwsnoyNuosL1jbzsoI-VyxZI7iSbGbwkGLGV_ZI',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: SITE_URL,
    siteName: 'HardwarePC',
    title: 'HardwarePC — Devenir technicien SAV en 12 semaines',
    description:
      'Parcours guidé de 12 semaines pour devenir technicien SAV PC : cours, diagnostics, études de cas, examens blancs et mises en situation client.',
    images: [{ url: `${SITE_URL}/og-image.png`, width: 1200, height: 630, alt: 'HardwarePC' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'HardwarePC — Devenir technicien SAV en 12 semaines',
    description:
      'Parcours guidé de 12 semaines pour devenir technicien SAV PC : cours, diagnostics, études de cas, examens blancs et mises en situation client.',
    images: [`${SITE_URL}/og-image.png`],
  },
};

// trigger redeploy
export default function RootLayout({ children }: { children: React.ReactNode }) {
  const gaId = process.env.NEXT_PUBLIC_GA_ID;

  return (
    <html lang="fr" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="relative">
        {children}
        <CookieConsent />
        {gaId && (
          <>
            <Script
              async
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${gaId}');
              `}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
