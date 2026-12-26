import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { NAME } from '@/content/site';
import { getPathname } from '@/i18n/navigation';
import { routing, type Locale } from '@/i18n/routing';

const REGION = { en: 'en_US', it: 'it_IT', fr: 'fr_FR' };

/** The address of a page in every language. English is also the one for everybody else. */
export const languagesOf = (href: string) => ({
  ...Object.fromEntries(routing.locales.map((l) => [l, getPathname({ locale: l, href })])),
  'x-default': getPathname({ locale: routing.defaultLocale, href }),
});

export async function pageMeta(locale: Locale, href: string, title: string, description: string): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'meta' });
  const url = getPathname({ locale, href });
  const image = { url: '/share.jpg', width: 1200, height: 630, alt: t('shareAlt') };
  return {
    title,
    description,
    alternates: { canonical: url, languages: languagesOf(href) },
    openGraph: {
      type: 'website', siteName: NAME, url, title, description, images: [image],
      locale: REGION[locale], alternateLocale: routing.locales.filter((l) => l !== locale).map((l) => REGION[l]),
    },
    twitter: { card: 'summary_large_image', images: [image] },
  };
}
