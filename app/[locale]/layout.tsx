import type { Metadata, Viewport } from 'next';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { Rakkas, Readex_Pro } from 'next/font/google';
import { notFound } from 'next/navigation';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import { TileDefs } from '@/components/Tiles';
import { NAME, SITE_URL } from '@/content/site';
import { routing } from '@/i18n/routing';
import { VIEW_SCRIPT } from '@/lib/view';
import '../globals.css';

const rakkas = Rakkas({ weight: '400', subsets: ['latin'], variable: '--font-name' });
const readex = Readex_Pro({ subsets: ['latin'], variable: '--font-text' });

export const generateStaticParams = () => routing.locales.map((locale) => ({ locale }));
export const viewport: Viewport = { themeColor: '#eef3fa' };
export async function generateMetadata({ params }: LayoutProps<'/[locale]'>): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: 'meta' });
  return { metadataBase: new URL(SITE_URL), title: { default: t('title'), template: `%s | ${NAME}` }, description: t('description') };
}

export default async function RootLayout({ children, params }: LayoutProps<'/[locale]'>) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  // The browser only gets the text its own components use.
  const { nav, gate, contact } = await getMessages();

  return (
    <html lang={locale} className={`${rakkas.variable} ${readex.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: VIEW_SCRIPT }} />
      </head>
      <body>
        <TileDefs />
        <NextIntlClientProvider messages={{ nav, gate, contact }}>
          <Header />
          <main id="content">{children}</main>
          <Footer />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
