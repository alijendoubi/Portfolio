import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { GateFigure } from '@/components/Gate';
import type { Project } from '@/content/projects';

/** What the rental workflow does, as a diagram. There is no screenshot to show. */
function Flow() {
  const t = useTranslations('flow');
  return (
    <div className="flow">
      <ol>
        {(['1', '2', '3'] as const).map((n) => (
          <li key={n}><span>{t(`in${n}`)}</span><i aria-hidden="true" /><span>{t(`out${n}`)}</span></li>
        ))}
      </ol>
      <p>{t('engine')}</p>
    </div>
  );
}

/** The picture of a project: a real screenshot where one exists, otherwise a drawing. */
export default function Figure({ project, sizes, preload }: { project: Project; sizes: string; preload?: boolean }) {
  const t = useTranslations('projects');
  if (project.slug === 'rental-automation') return <Flow />;
  if (!project.image) return <div className="drawing" role="img" aria-label={t('agentic-fintech.alt')}><GateFigure /></div>;
  return <Image src={project.image.src} width={project.image.width} height={project.image.height} alt={t(`${project.slug}.alt` as 'bedly.alt')} sizes={sizes} preload={preload} />;
}
