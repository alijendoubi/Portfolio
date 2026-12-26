import { useTranslations } from 'next-intl';
import CopyEmail from '@/components/CopyEmail';
import { LINKS } from '@/content/site';
import { Link } from '@/i18n/navigation';

export default function Footer() {
  const t = useTranslations('contact');
  const nav = useTranslations('nav');
  return (
    <footer id="contact" className="contact">
      {/* On the home page the 3D name runs here, next to the address. */}
      <div id="finale" aria-hidden="true" />
      <div className="wrap">
        <h2>{t('title')}</h2>
        <p>{t('text')}</p>
        <CopyEmail />
        <ul className="links">
          <li><a href={LINKS.linkedin}>LinkedIn</a></li>
          <li><a href={LINKS.github}>GitHub</a></li>
          <li><Link href="/craft" prefetch={false}>{nav('craft')}</Link></li>
          <li>{t('city')}</li>
        </ul>
      </div>
      <div className="frieze" aria-hidden="true" />
    </footer>
  );
}
