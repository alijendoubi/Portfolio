import type { Metadata } from 'next';
import { useTranslations } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { use } from 'react';
import { Letter } from '@/components/Tiles';
import { AWARDS } from '@/content/cv';
import { PROJECTS } from '@/content/projects';
import { studioUrl } from '@/content/site';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { pageMeta } from '@/lib/meta';

export async function generateMetadata({ params }: PageProps<'/[locale]/founder'>): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: 'meta' });
  return pageMeta(locale, '/founder', t('founderTitle'), t('founderDescription'));
}

export default function Founder({ params }: PageProps<'/[locale]/founder'>) {
  const locale = use(params).locale as Locale;
  setRequestLocale(locale);
  const t = useTranslations('founder');
  const p = useTranslations('projects');

  return (
    <div className="wrap page">
      <header className="page-head">
        <h1>{t('title')}</h1>
        <p className="lead">{t('lead')}</p>
        <p className="row"><a className="main" href={studioUrl(locale)}>{t('studio')}</a></p>
      </header>
      <section className="split">
        <div>
          <h2>{t('productsTitle')}</h2>
          <p>{t('productsText')}</p>
        </div>
        <ul className="products">
          {PROJECTS.map(({ slug, letter, facts }) => (
            <li key={slug}>
              <Link href={`/work/${slug}`}>
                <Letter char={letter} />
                <span><strong>{p(`${slug}.name`)}</strong><span>{p(`${slug}.line`)}</span><span className="status">{p(`${slug}.status`, facts)}</span></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section className="split">
        <h2>{t('awardsTitle')}</h2>
        <ul className="list">{AWARDS.map(({ id, year }) => <li key={id}><h3>{t(id)}{year && `, ${year}`}</h3></li>)}</ul>
      </section>
      <section className="split"><h2>{t('beforeTitle')}</h2><p className="prose">{t('before')}</p></section>
      <section className="split"><h2>{t('teachTitle')}</h2><p className="prose">{t('teach')}</p></section>
    </div>
  );
}
