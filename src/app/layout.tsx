import type { Metadata } from 'next';
import { Cormorant_Garamond, Plus_Jakarta_Sans, Amiri, Cairo } from 'next/font/google';
import './globals.css';
import { LanguageProvider } from '@/components/LanguageContext';
import { AuthProvider } from '@/components/AuthContext';
import { CartProvider } from '@/components/CartContext';
import { SettingsProvider } from '@/components/SettingsContext';
import StoreShell from '@/components/StoreShell';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-cormorant',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

const amiri = Amiri({
  subsets: ['arabic'],
  weight: ['400', '700'],
  variable: '--font-amiri',
  display: 'swap',
});

const cairo = Cairo({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-cairo',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'AREEQ Perfumes — عريق للعطور | Luxury Niche Perfumery',
  description:
    'Discover Areeq Perfumes — handcrafted oriental oud, amber, and niche extrait de parfum fragrances delivered across Egypt. Pay seamlessly with InstaPay, Vodafone Cash, or Cash on Delivery.',
  icons: {
    icon: '/assets/favicon.png',
    apple: '/assets/apple-touch-icon.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      dir="ltr"
      className={`${cormorant.variable} ${jakarta.variable} ${amiri.variable} ${cairo.variable}`}
    >
      <body className="font-sans bg-obsidian text-ivory min-h-screen flex flex-col antialiased selection:bg-gold/25 selection:text-ivory">
        <LanguageProvider>
          <SettingsProvider>
            <AuthProvider>
              <CartProvider>
                <StoreShell>{children}</StoreShell>
              </CartProvider>
            </AuthProvider>
          </SettingsProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
