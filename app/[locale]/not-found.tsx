import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';

export default function NotFound() {
  const t = useTranslations('notFound');
  return (
    <div className="wrap lost">
      <div className="wall" aria-hidden="true">{Array.from({ length: 16 }, (_, i) => <i key={i} />)}</div>
      <div>
        <h1>{t('title')}</h1>
        <p className="lead">{t('text')}</p>
        <p className="row"><Link className="main" href="/">{t('home')}</Link></p>
      </div>
    </div>
  );
}
