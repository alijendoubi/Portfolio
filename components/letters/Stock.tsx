'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { deliver, PRODUCTS, SHELF, type Crate } from '@/lib/stations';

// The order they arrived in. Demo data.
const ARRIVED: [Crate['product'], number][] = [['eggs', 12], ['cream', 2], ['tomatoes', 5], ['butter', 20], ['milk', 3]];
const START = ARRIVED.reduce<Crate[]>((shelf, [product, days], id) => deliver(shelf, { id, product, days }), []);
type Entry = { kind: 'out' | 'in'; crate: Crate; place: number };

export function useStock() {
  const [{ crates, last }, set] = useState<{ crates: Crate[]; last: Entry | null; next: number }>({ crates: START, last: null, next: ARRIVED.length });
  const take = () => set((s) => (s.crates.length ? { ...s, crates: s.crates.slice(1), last: { kind: 'out', crate: s.crates[0], place: 0 } } : s));
  const bring = () =>
    set((s) => {
      if (s.crates.length >= SHELF) return s;
      const crate = { id: s.next, product: PRODUCTS[s.next % PRODUCTS.length], days: 1 + Math.floor(Math.random() * 24) };
      const crates = deliver(s.crates, crate);
      return { crates, next: s.next + 1, last: { kind: 'in', crate, place: crates.indexOf(crate) + 1 } };
    });
  return { crates, last, take, bring };
}
type Stock = ReturnType<typeof useStock>;

export function StockPanel({ crates, last, take, bring }: Stock) {
  const t = useTranslations('stock');
  return (
    <>
      <h2 id="B-title">{t('title')}</h2>
      <p>{t('text')}</p>
      <div className="row">
        <button type="button" className="main" onClick={take} aria-disabled={crates.length === 0}>{t('take')}</button>
        <button type="button" className="plain" onClick={bring} aria-disabled={crates.length >= SHELF}>{t('deliver')}</button>
      </div>
      <p className="log" aria-live="polite">
        {last && <span key={`${last.kind}${last.crate.id}`}>{t(last.kind, { product: t(last.crate.product), days: last.crate.days, place: last.place })}</span>}
        {crates.length === 0 && <span> {t('empty')}</span>}
      </p>
      <p className="small">{t('note')}</p>
    </>
  );
}

/** The shelf, drawn flat for the simple view. */
export function StockFigure({ crates }: Stock) {
  const t = useTranslations('stock');
  return <ol className="shelf">{crates.map((c) => <li key={c.id}><b>{t(c.product)}</b>{t('days', { days: c.days })}</li>)}</ol>;
}
