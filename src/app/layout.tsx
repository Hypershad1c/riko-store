import type { Metadata, Viewport } from 'next';
import { getStoreSettings, themeStyle } from '@/lib/settings';
import { CartProvider } from '@/components/cart-provider';
import { ServiceWorkerRegistration } from '@/components/service-worker-registration';
import { PwaInstallBanner } from '@/components/pwa-install-banner';
import { getDirection, getDictionary, getLocale } from '@/i18n/config';
import { Space_Grotesk } from 'next/font/google';
import { ThemeScript } from '@/app/theme-script';
import './globals.css';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin', 'latin-ext', 'vietnamese'],
  variable: '--font-sans',
  display: 'swap',
  weight: ['300', '400', '500', '600', '700'],
});

export const viewport: Viewport = { themeColor: '#087f5b' };

export async function generateMetadata(): Promise<Metadata> {
  const [settings, locale] = await Promise.all([getStoreSettings(), getLocale()]);
  return {
    title: settings.storeName,
    description: 'Digital services from ' + settings.storeName + '.',
    manifest: '/manifest.webmanifest',
    alternates: { languages: { [locale]: '/' } },
    icons: {
      icon: [
        { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
        { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      ],
      apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
    },
    appleWebApp: { capable: true, title: settings.storeName, statusBarStyle: 'default' },
  };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [settings, locale] = await Promise.all([getStoreSettings(), getLocale()]);
  return (
    <html lang={locale} dir={getDirection(locale)} style={themeStyle(settings)} className={spaceGrotesk.variable + ' h-full antialiased'}>
      <head>
        <ThemeScript />
      </head>
      <body className='min-h-full'><CartProvider><ServiceWorkerRegistration /><PwaInstallBanner copy={getDictionary(locale).pwa} />{children}</CartProvider></body>
    </html>
  );
}
