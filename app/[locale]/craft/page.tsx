import type { Metadata } from 'next';
import { useFormatter, useTranslations } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { use } from 'react';
import { LINKS, MEASURED, NAME, TOOLS } from '@/content/site';
import type { Locale } from '@/i18n/routing';
import { pageMeta } from '@/lib/meta';

export async function generateMetadata({ params }: PageProps<'/[locale]/craft'>): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: 'meta' });
  return pageMeta(locale, '/craft', t('craftTitle'), t('craftDescription'));
}

export default function Craft({ params }: PageProps<'/[locale]/craft'>) {
  setRequestLocale(use(params).locale as Locale);
  const t = useTranslations('craft');
  const format = useFormatter();
  const numbers = [
    [t('fps'), format.number(MEASURED.fps)],
    [t('fpsLow'), format.number(MEASURED.fpsLow)],
    [t('draws'), format.number(MEASURED.draws)],
    [t('triangles'), format.number(MEASURED.triangles)],
    [t('models'), format.number(MEASURED.models)],
    [t('script'), t('size', { kb: MEASURED.script })],
    [t('scriptPlain'), t('size', { kb: MEASURED.scriptPlain })],
  ];

  return (
    <div className="wrap page">
      <header className="page-head">
        <h1>{t('title')}</h1>
        <p className="lead">{t('lead')}</p>
        <p className="row"><a className="main" href={LINKS.code}>{t('code')}</a></p>
      </header>
      {(['name', 'tiles', 'gate', 'text', 'xray'] as const).map((key) => (
        <section key={key} className="split">
          <h2>{t(`${key}Title`)}</h2>
          <div className="prose">
            {t(key, { letters: NAME.replace(' ', '').length }).split('\n\n').map((p) => <p key={p}>{p}</p>)}
          </div>
        </section>
      ))}
      <section className="split">
        <div>
          <h2>{t('numbersTitle')}</h2>
          <p>{t('numbersText', { date: new Date(MEASURED.date), width: MEASURED.width, height: MEASURED.height })}</p>
        </div>
        <dl className="table numbers">
          {numbers.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
        </dl>
      </section>
      <section className="split"><h2>{t('toolsTitle')}</h2><p className="prose">{TOOLS.join(', ')}</p></section>
    </div>
  );
}
