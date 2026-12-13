import type { Metadata } from 'next';
import { DM_Sans, Playfair_Display } from 'next/font/google';
import { ThemeProvider } from 'next-themes';
import { Toaster } from 'sonner';
import './globals.css';

const dmSans = DM_Sans({ subsets: ['latin'], variable: '--font-dm-sans', display: 'swap' });
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair', display: 'swap' });

export const metadata: Metadata = {
  title: 'MiniShop — O‘z internet-do‘koningizni yarating',
  description: 'O‘z do‘koningiz. O‘z brendingiz. Yangi imkoniyatlar. Premium onlayn-do‘kon konstruktori.',
  applicationName: 'MiniShop',
  authors: [{ name: 'MiniShop' }],
  keywords: ['onlayn do‘kon', 'e-commerce', 'konstruktor', 'O‘zbekiston', 'MiniShop'],
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/icon.svg', type: 'image/svg+xml', sizes: '512x512' },
    ],
    apple: [{ url: '/icon.svg', type: 'image/svg+xml' }],
    shortcut: '/favicon.svg',
  },
  openGraph: {
    title: 'MiniShop — O‘z internet-do‘koningizni yarating',
    description: 'O‘z do‘koningiz. O‘z brendingiz. Yangi imkoniyatlar.',
    type: 'website',
    siteName: 'MiniShop',
    images: [{ url: '/icon.svg' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MiniShop',
    description: 'O‘z internet-do‘koningizni yarating',
    images: ['/icon.svg'],
  },
  manifest: '/manifest.json',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz" suppressHydrationWarning>
      <head>
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="apple-touch-icon" href="/icon.svg" />
        <meta name="theme-color" content="#171717" />
      </head>
      <body className={`${dmSans.variable} ${playfair.variable} font-sans antialiased bg-ivory text-obsidian dark:bg-obsidian dark:text-ivory`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
          <Toaster richColors position="top-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
