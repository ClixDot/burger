import type { Metadata, Viewport } from 'next';
import { Anton, Cormorant_Garamond, Manrope } from 'next/font/google';
import './globals.css';

const display = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-display',
  display: 'swap',
});

/** Condensed poster face — used only for the giant hero title. */
const poster = Anton({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-poster',
  display: 'swap',
});

const ui = Manrope({
  subsets: ['latin'],
  variable: '--font-ui',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Ember — Burger Atelier',
  description: 'Four burgers built over live fire. Dry-aged beef, butter brioche and nothing you do not need.',
  openGraph: {
    title: 'Ember — Burger Atelier',
    description: 'Four burgers built over live fire.',
    type: 'website',
  },
};

export const viewport: Viewport = {
  themeColor: '#000000',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${poster.variable} ${ui.variable}`}>
      <body id="top">{children}</body>
    </html>
  );
}
