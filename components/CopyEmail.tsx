'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { EMAIL } from '@/content/site';

export default function CopyEmail() {
  const t = useTranslations('contact');
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {} // The address stays on screen to select by hand.
  };
  return (
    <div className="copy">
      <a className="address" href={`mailto:${EMAIL}`}>{EMAIL}</a>
      <button type="button" className="main" onClick={copy}><span aria-live="polite">{copied ? t('copied') : t('copy')}</span></button>
    </div>
  );
}
