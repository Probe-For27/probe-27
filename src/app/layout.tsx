import type { Metadata, Viewport } from 'next';
import { AuthProvider } from '@/components/AuthProvider';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#050b24',
};

export const metadata: Metadata = {
  title: 'PROBE 2027',
  description:
    'PROBE 2027 is the annual international technical symposium of the Department of ECE, NIT Tiruchirappalli. 4–7 February 2027. Workshops, competitions, guest lectures and more.',
  icons: { icon: '/favicon.svg' },
  openGraph: {
    type: 'website',
    siteName: 'PROBE 2027',
    title: 'PROBE 2027 | From Silicon to Systems',
    description: 'Four days of workshops, competitions and guest lectures. 4–7 February 2027, NIT Tiruchirappalli.',
    url: 'https://probenitt.org/',
    images: [{ url: 'https://probenitt.org/images/og-home.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'PROBE 2027 | From Silicon to Systems',
    description: 'Four days of workshops, competitions and guest lectures. 4–7 February 2027, NIT Tiruchirappalli.',
    images: ['https://probenitt.org/images/og-home.png'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=Orbitron:wght@400;500;600;700;800;900&family=Figtree:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700;800;900&family=Rajdhani:wght@400;500;600;700&family=Montserrat:wght@500;600;700;800&family=VT323&display=swap"
          rel="stylesheet"
        />
        <link href="/styles/style.css" rel="stylesheet" />
        <link href="/styles/pages.css" rel="stylesheet" />
      </head>
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
