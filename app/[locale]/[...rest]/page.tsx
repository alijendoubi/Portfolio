import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import type { Locale } from '@/i18n/routing';

export async function generateMetadata({ params }: PageProps<'/[locale]/[...rest]'>): Promise<Metadata> {
  const t = await getTranslations({ locale: (await params).locale as Locale, namespace: 'meta' });
  return { title: t('notFoundTitle') };
}

/** Sends every unknown address to the page in not-found.tsx, inside the normal layout. */
export default function Rest() {
  notFound();
}
