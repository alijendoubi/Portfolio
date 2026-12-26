import type { Metadata } from 'next';
import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { use } from 'react';
import Quote from '@/components/Quote';
import { AWARDS, JOBS, SKILLS, SPOKEN, STUDY } from '@/content/cv';
import { PROJECTS } from '@/content/projects';
import { CV, EMAIL, LINKS } from '@/content/site';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { pageMeta } from '@/lib/meta';

export async function generateMetadata({ params }: PageProps<'/[locale]/hire'>): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations({ locale, namespace: 'meta' });
  return pageMeta(locale, '/hire', t('hireTitle'), t('hireDescription'));
}

const FIRST = ['bedly', 'agentic-fintech', 'equilibrium'];

export default function Hire({ params }: PageProps<'/[locale]/hire'>) {
  setRequestLocale(use(params).locale as Locale);
  const t = useTranslations('hire');
  const p = useTranslations('projects');
  const award = useTranslations('founder');
  const format = useFormatter();
  const languages = new Intl.DisplayNames(useLocale(), { type: 'language' });
  const month = (d: string) => format.dateTime(new Date(`${d}-15`), { month: 'short', year: 'numeric' });

  return (
    <div className="wrap page">
      <header className="page-head">
        <h1>{t('title')}</h1>
        <p className="lead">{t('lead')}</p>
        <p>{t('now')}</p>
        <p className="row">
          <a className="main" href={CV} download>{t('cv')}</a>
          <a className="plain" href={`mailto:${EMAIL}`}>{t('email')}</a>
          <a className="plain" href={LINKS.linkedin}>LinkedIn</a>
          <a className="plain" href={LINKS.github}>GitHub</a>
        </p>
      </header>

      <section className="split">
        <h2>{t('experience')}</h2>
        <ol className="jobs">
          {JOBS.map((job) => (
            <li key={job.id}>
              <h3>{t(`jobs.${job.id}.role`)}, {job.company}</h3>
              <p className="when">{month(job.from)} – {job.to ? month(job.to) : t('present')} · {t(`jobs.${job.id}.place`)}</p>
              <ul>
                {Array.from({ length: job.points }, (_, i) => (
                  <li key={i}>{t(`jobs.${job.id}.point${i + 1}` as 'jobs.tunwic.point1')}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>

      <section className="split">
        <h2>{t('proofTitle')}</h2>
        <ul className="list">
          {PROJECTS.filter((x) => FIRST.includes(x.slug)).map(({ slug, facts }) => (
            <li key={slug}>
              <h3><Link href={`/work/${slug}`}>{p(`${slug}.name`)}</Link></h3>
              <p>{p(`${slug}.line`)}</p>
              <p className="status">{p(`${slug}.status`, facts)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="split">
        <h2>{t('skills')}</h2>
        <dl className="table">
          {(Object.keys(SKILLS) as (keyof typeof SKILLS)[]).map((key) => (
            <div key={key}><dt>{t(`skill.${key}`)}</dt><dd>{SKILLS[key].join(', ')}</dd></div>
          ))}
        </dl>
      </section>

      <section className="split">
        <h2>{t('education')}</h2>
        <ul className="list">
          <li><h3>{t('degree')}</h3><p>{t('degreePlace', { from: String(STUDY.from), to: String(STUDY.to) })}</p></li>
          <li><h3>{t('certificate')}</h3><p>{t('certificatePlace', { from: String(STUDY.certificateFrom), to: String(STUDY.certificateTo) })}</p></li>
        </ul>
      </section>

      <section className="split">
        <h2>{award('awardsTitle')}</h2>
        <ul className="list">{AWARDS.map(({ id, year }) => <li key={id}><p>{award(id)}{year && `, ${year}`}</p></li>)}</ul>
      </section>

      <section className="split">
        <h2>{t('languages')}</h2>
        <dl className="table">
          {SPOKEN.map(({ code, level }) => <div key={code}><dt>{languages.of(code)}</dt><dd>{level ?? t('native')}</dd></div>)}
        </dl>
      </section>

      <Quote from="vertalis" />
    </div>
  );
}
