import type { Metadata } from 'next';
import { getStoreSettings, themeStyle } from '@/lib/settings';
import { CartProvider } from '@/components/cart-provider';
import { getDirection, getLocale } from '@/i18n/config';
import { Space_Grotesk } from 'next/font/google';
import { ThemeScript } from '@/app/theme-script';
import './globals.css';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin', 'latin-ext', 'vietnamese'],
  variable: '--font-sans',
  display: 'swap',
  weight: ['300', '400', '500', '600', '700'],
});

export async function generateMetadata(): Promise<Metadata> {
  const [settings, locale] = await Promise.all([getStoreSettings(), getLocale()]);
  return { title: settings.storeName, description: 'Digital services from ' + settings.storeName + '.', alternates: { languages: { [locale]: '/' } } };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [settings, locale] = await Promise.all([getStoreSettings(), getLocale()]);
  return (
    <html lang={locale} dir={getDirection(locale)} style={themeStyle(settings)} className={spaceGrotesk.variable + ' h-full antialiased'}>
      <head>
        <ThemeScript />
      </head>
      <body className='min-h-full'><CartProvider>{children}</CartProvider></body>
    </html>
  );
}
