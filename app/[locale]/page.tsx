import type { Metadata } from 'next';
import { NextIntlClientProvider, useMessages, useTranslations } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import Image from 'next/image';
import { use } from 'react';
import Figure from '@/components/Figure';
import Story from '@/components/Story';
import { GlazedName, Letter } from '@/components/Tiles';
import { OTHER_PROJECTS, PROJECTS } from '@/content/projects';
import { EMAIL, LINKS, NAME, SITE_URL } from '@/content/site';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { pageMeta } from '@/lib/meta';

export async function generateMetadata({ params }: PageProps<'/[locale]'>): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: 'meta' });
  const meta = await pageMeta(locale, '/', t('title'), t('description'));
  return { ...meta, title: { absolute: t('title') } };
}

const PATHS = [
  { href: '/hire', title: 'pathHire', text: 'pathHireText' },
  { href: '/services', title: 'pathServices', text: 'pathServicesText' },
  { href: '/founder', title: 'pathFounder', text: 'pathFounderText' },
] as const;

export default function Home({ params }: PageProps<'/[locale]'>) {
  const locale = use(params).locale as Locale;
  setRequestLocale(locale);
  const t = useTranslations('home');
  const p = useTranslations('projects');
  const other = useTranslations('other');
  const meta = useTranslations('meta');
  // Only the opening needs the text of the demos in the browser.
  const { story, gate, rental, bedly, atlas, stock } = useMessages();

  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: NAME,
    url: SITE_URL,
    image: `${SITE_URL}/portrait.webp`,
    email: `mailto:${EMAIL}`,
    jobTitle: meta('jobTitle'),
    address: { '@type': 'PostalAddress', addressLocality: 'Rome', addressCountry: 'IT' },
    sameAs: [LINKS.linkedin, LINKS.github],
    knowsLanguage: ['ar', 'en', 'fr', 'it', 'de'],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, '\\u003c') }} />
      <h1 className="sr-only">{NAME}</h1>
      <NextIntlClientProvider messages={{ story, gate, rental, bedly, atlas, stock }}>
        <Story projects={PROJECTS.map(({ letter, slug }) => ({ letter, slug, name: p(`${slug}.name`) }))}>
          <GlazedName rows={['ALI', 'JENDOUBI']} className="name-wide" />
          <GlazedName rows={['ALI', 'JEN', 'DOUBI']} className="name-tall" />
        </Story>
      </NextIntlClientProvider>

      <section id="work" className="wrap work">
        <div className="intro">
          <h2>{t('workTitle')}</h2>
          <p>{t('workText')}</p>
        </div>
        <ol className="projects">
          {PROJECTS.map((project) => {
            const { slug, letter, facts } = project;
            return (
              <li key={slug} id={slug}>
                <article className="project">
                  <div className="shown">
                    <div className="frame"><Figure project={project} sizes="(max-width: 60rem) 92vw, 56vw" /></div>
                    {/* The gate drawing already is the letter I. */}
                    {letter !== 'I' && <Letter char={letter} />}
                  </div>
                  <div className="about">
                    <h3><Link href={`/work/${slug}`}>{p(`${slug}.name`)}</Link></h3>
                    <p>{p(`${slug}.line`)}</p>
                    <p className="status">{p(`${slug}.status`, facts)}</p>
                  </div>
                </article>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="wrap more">
        <div className="intro">
          <h2>{t('moreTitle')}</h2>
          <p>{t('moreText')}</p>
        </div>
        <ul>
          {OTHER_PROJECTS.map((o) => (
            <li key={o.id}>
              <h3><a href={o.href}>{o.name ?? other('crmName')}</a></h3>
              <p>{other(o.id)}</p>
              <p className="stack">{o.stack.join(', ')}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="paths">
        <div className="frieze" aria-hidden="true" />
        <div className="wrap">
          <h2>{t('pathsTitle')}</h2>
          <ul>
            {PATHS.map((path) => (
              <li key={path.href}>
                <Link href={path.href}>
                  <strong>{t(path.title)}</strong>
                  <span>{t(path.text)}</span>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17M13 5l7 7-7 7" /></svg>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wrap me">
        <Image src="/portrait.webp" width={800} height={1000} alt={t('photo')} unoptimized />
        <div className="prose">
          <h2>{t('aboutTitle')}</h2>
          {t('about').split('\n\n').map((text) => <p key={text}>{text}</p>)}
        </div>
      </section>
    </>
  );
}
