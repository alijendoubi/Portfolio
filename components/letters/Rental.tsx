'use client';

import { useTranslations } from 'next-intl';
import { useCallback, useState } from 'react';
import { KINDS, type Mail } from '@/lib/stations';

export function useRental() {
  const [mail, setMail] = useState<Mail[]>([]);
  const send = useCallback((kind: Mail['kind']) => setMail((m) => [...m, { id: (m.at(-1)?.id ?? 0) + 1, kind }].slice(-9)), []);
  return { mail, send };
}
type Rental = ReturnType<typeof useRental>;

export function RentalPanel({ mail, send }: Rental) {
  const t = useTranslations('rental');
  return (
    <>
      <h2 id="J-title">{t('title')}</h2>
      <p>{t('text')}</p>
      <div className="choices">
        {KINDS.map((kind) => <button key={kind} type="button" onClick={() => send(kind)}>{t(kind)}</button>)}
      </div>
      <p className="log" aria-live="polite">{mail.length > 0 && <span key={mail.at(-1)!.id}>{t(`${mail.at(-1)!.kind}Done`)}</span>}</p>
      <p className="small">{t('note')}</p>
    </>
  );
}

/** The three trays, drawn flat for the simple view. */
export function RentalFigure({ mail }: Rental) {
  const t = useTranslations('rental');
  return (
    <ul className="trays">
      {KINDS.map((kind) => (
        <li key={kind} data-kind={kind}>
          <div aria-hidden="true">{mail.filter((m) => m.kind === kind).map((m) => <i key={m.id} />)}</div>
          {t(kind)}
        </li>
      ))}
    </ul>
  );
}
