import type { Metadata } from "next";
import { getStoreSettings, themeStyle } from "@/lib/settings";
import { CartProvider } from "@/components/cart-provider";
import { getDirection, getLocale } from "@/i18n/config";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const [settings, locale] = await Promise.all([getStoreSettings(), getLocale()]);
  return { title: settings.storeName, description: `Digital services from ${settings.storeName}.`, alternates: { languages: { [locale]: "/" } } };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [settings, locale] = await Promise.all([getStoreSettings(), getLocale()]);
  return (
    <html lang={locale} dir={getDirection(locale)} className="h-full antialiased" style={themeStyle(settings)}>
      <body className="min-h-full"><CartProvider>{children}</CartProvider></body>
    </html>
  );
}
