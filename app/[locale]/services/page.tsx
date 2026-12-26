import type { Metadata } from 'next';
import { useFormatter, useTranslations } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { use } from 'react';
import Quote from '@/components/Quote';
import { PRICES, studioUrl } from '@/content/site';
import type { Locale } from '@/i18n/routing';
import { pageMeta } from '@/lib/meta';

export async function generateMetadata({ params }: PageProps<'/[locale]/services'>): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: 'meta' });
  return pageMeta(locale, '/services', t('servicesTitle'), t('servicesDescription'));
}

export default function Services({ params }: PageProps<'/[locale]/services'>) {
  const locale = use(params).locale as Locale;
  setRequestLocale(locale);
  const t = useTranslations('services');
  const format = useFormatter();
  const euro = (n: number) => format.number(n, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
  const prices = Object.fromEntries(Object.entries(PRICES).map(([k, v]) => [k, euro(v)])) as Record<keyof typeof PRICES, string>;
  const offers = [
    { name: t('priceSites'), price: t('from', { price: prices.site }), text: t('priceSitesText', prices) },
    { name: t('priceRental'), price: prices.rentalSetup, text: t('priceRentalText', prices) },
    { name: t('priceContent'), price: t('monthly', { price: prices.content }), text: t('priceContentText') },
  ];

  return (
    <>
      <div className="wrap page">
        <header className="page-head">
          <h1>{t('title')}</h1>
          <p className="lead">{t('lead')}</p>
          <p className="row"><a className="main" href={`${studioUrl(locale)}#contact`}>{t('book')}</a><span className="small">{t('bookNote')}</span></p>
        </header>
        <section className="split">
          <h2>{t('buildTitle')}</h2>
          <ul className="list">
            {(['agents', 'automation', 'apps', 'sites'] as const).map((key) => (
              <li key={key}><h3>{t(key)}</h3><p>{t(`${key}Text`)}</p></li>
            ))}
          </ul>
        </section>
      </div>
      <section className="prices">
        <div className="wrap">
          <h2>{t('pricesTitle')}</h2>
          <p>{t('pricesText')}</p>
          <ul>
            {offers.map((o) => (
              <li key={o.name}><h3>{o.name}</h3><p className="price">{o.price}</p><p>{o.text}</p></li>
            ))}
          </ul>
        </div>
      </section>
      <div className="wrap page">
        <section className="split">
          <h2>{t('runTitle')}</h2>
          <ol className="list">
            {(['step1', 'step2', 'step3', 'step4'] as const).map((key) => (
              <li key={key}><h3>{t(key)}</h3><p>{t(`${key}Text`)}</p></li>
            ))}
          </ol>
        </section>
        <section className="quotes">
          <h2>{t('quotesTitle')}</h2>
          <Quote from="bedly" />
          <Quote from="vertalis" />
        </section>
      </div>
    </>
  );
}
