'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useRef, useSyncExternalStore } from 'react';
import { NAME } from '@/content/site';
import { Link, usePathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { readView, serverView, setView, subscribeView } from '@/lib/view';

const PAGES = [
  { key: 'work', href: '/#work' },
  { key: 'hire', href: '/hire' },
  { key: 'services', href: '/services' },
  { key: 'founder', href: '/founder' },
  { key: 'contact', href: '#contact' },
] as const;

export default function Header() {
  const t = useTranslations('nav');
  const path = usePathname();
  const locale = useLocale();
  const menu = useRef<HTMLElement>(null);
  const simple = useSyncExternalStore(subscribeView, readView, serverView) === 'simple';
  const close = () => menu.current?.matches(':popover-open') && menu.current.hidePopover();

  return (
    <header className="top">
      <a className="skip" href="#content">{t('skip')}</a>
      {path === '/' ? (
        <button type="button" className="switch" role="switch" aria-checked={simple} onClick={() => setView(simple ? 'full' : 'simple')}>
          <i aria-hidden="true" />{t('simple')}
        </button>
      ) : (
        <Link className="wordmark" href="/" aria-label={t('home')}>{NAME}</Link>
      )}
      <button type="button" className="menu-button" popoverTarget="menu">{t('menu')}</button>
      <nav id="menu" popover="auto" ref={menu} aria-label={t('label')}>
        {PAGES.map(({ key, href }) =>
          href.startsWith('#') ? (
            <a key={key} href={href} onClick={close}>{t(key)}</a>
          ) : (
            <Link key={key} href={href} onClick={close} aria-current={path === href ? 'page' : undefined}>{t(key)}</Link>
          ),
        )}
        <ul className="languages" aria-label={t('language')}>
          {routing.locales.map((l) => (
            <li key={l}>
              <Link href={path} locale={l} lang={l} hrefLang={l} onClick={close} aria-current={l === locale ? 'true' : undefined}>
                {l.toUpperCase()} <span className="sr-only">{new Intl.DisplayNames(l, { type: 'language' }).of(l)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
