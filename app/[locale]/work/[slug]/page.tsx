import type { Metadata } from 'next';
import { useTranslations } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { use } from 'react';
import Figure from '@/components/Figure';
import GateDemo from '@/components/Gate';
import Quote from '@/components/Quote';
import { Landing, Letter, Traveller } from '@/components/Tiles';
import { PROJECTS } from '@/content/projects';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { pageMeta } from '@/lib/meta';

export const generateStaticParams = () => PROJECTS.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<'/[locale]/work/[slug]'>): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = PROJECTS.find((p) => p.slug === slug);
  const t = await getTranslations({ locale: locale as Locale, namespace: 'projects' });
  if (!project) return { title: (await getTranslations({ locale: locale as Locale, namespace: 'meta' }))('notFoundTitle') };
  return pageMeta(locale as Locale, `/work/${slug}`, t(`${project.slug}.name`), t(`${project.slug}.line`));
}

export default function CaseStudy({ params }: PageProps<'/[locale]/work/[slug]'>) {
  const { locale, slug } = use(params);
  setRequestLocale(locale as Locale);
  const t = useTranslations('projects');
  const index = PROJECTS.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();
  const project = PROJECTS[index];
  const next = PROJECTS[(index + 1) % PROJECTS.length];

  // Not every project has every text. A test checks that each key listed in content/ exists.
  const text = (key: string) => t(`${slug}.${key}` as 'bedly.problem', project.facts);
  const has = (key: string) => t.has(`${slug}.${key}` as 'bedly.problem');
  const facts = [
    ...(['status', 'role', 'team'] as const).filter(has).map((key) => ({ key, value: text(key) })),
    ...(project.year ? [{ key: 'year' as const, value: String(project.year) }] : []),
    { key: 'stack' as const, value: project.stack.join(', ') },
  ];

  return (
    <article className="case">
      <header className={`wrap case-head ${project.letter === 'I' ? '' : 'with-letter'}`}>
        <div>
          <h1>{text('name')}</h1>
          <p className="lead">{text('line')}</p>
          <p className="row">
              {project.links.map(({ kind, href }, i) => {
                const props = { className: i ? 'plain' : 'main', children: t(`labels.${kind}`) };
                return href.startsWith('/') ? <Link key={href} href={href} {...props} /> : <a key={href} href={href} {...props} />;
              })}
              <Link className="plain" href={{ pathname: '/', hash: project.slug }}>{t('labels.back')}</Link>
            </p>
        </div>
        {/* On the gate's own page, the gate below is the letter. */}
        {project.letter !== 'I' && <Landing char={project.letter}><Letter char={project.letter} /></Landing>}
      </header>

      <div className="wrap">
        {slug === 'agentic-fintech' ? (
          <GateDemo />
        ) : (
          <figure className={slug === 'makhzen' ? 'evidence pair' : 'evidence'}>
            <div className="frame"><Figure project={project} sizes="(max-width: 82rem) 92vw, 76rem" preload /></div>
            {slug === 'makhzen' && (
              <div className="frame"><Image src="/work/stock-phone.png" width={487} height={892} alt={t('makhzen.altPhone')} sizes="(max-width: 60rem) 60vw, 20rem" /></div>
            )}
            <figcaption>{text('caption')}</figcaption>
          </figure>
        )}
      </div>

      <div className="wrap case-body">
        <dl className="facts">
          {facts.map(({ key, value }) => (
            <div key={key}><dt>{t(`labels.${key}`)}</dt><dd>{value}</dd></div>
          ))}
        </dl>
        <div className="prose">
          {project.sections.map((key) => (
            <section key={key}>
              <h2>{t(`labels.${key}`)}</h2>
              {text(key).split('\n\n').map((p) => <p key={p}>{p}</p>)}
              {key === 'built' && project.points > 0 && (
                <ul>{Array.from({ length: project.points }, (_, i) => <li key={i}>{text(`point${i + 1}`)}</li>)}</ul>
              )}
            </section>
          ))}
          {slug === 'bedly' && <Quote from="bedly" />}
        </div>
      </div>

      <Link className="next" href={`/work/${next.slug}`}>
        <span className="wrap">
          <span><small>{t('labels.next')}</small><strong>{t(`${next.slug}.name`)}</strong></span>
          <Traveller name={`letter-${next.letter}`}><Letter char={next.letter} /></Traveller>
        </span>
      </Link>
    </article>
  );
}
