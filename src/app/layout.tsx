import type { Metadata } from "next";
import { getStoreSettings, themeStyle } from "@/lib/settings";
import { CartProvider } from "@/components/cart-provider";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getStoreSettings();
  return { title: settings.storeName, description: `Digital services from ${settings.storeName}.` };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const settings = await getStoreSettings();
  return (
    <html lang="en" dir="ltr" className="h-full antialiased" style={themeStyle(settings)}>
      <body className="min-h-full"><CartProvider>{children}</CartProvider></body>
    </html>
  );
}
