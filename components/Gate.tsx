'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { Clay, Landing } from '@/components/Tiles';
import { decide, LIMITS } from '@/lib/gate';
import { GATE_CUT } from '@/scene/motion';

const AGES = [2, 90, null];

export function useGate() {
  const t = useTranslations('gate');
  const format = useFormatter();
  const euro = (n: number) => format.number(n, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
  const [value, setValue] = useState(12000);
  const [price, setPrice] = useState(0);
  const [log, setLog] = useState<{ id: number; allowed: boolean; text: string }[]>([]);
  const verdict = useMemo(() => decide({ valueEur: value, priceAgeSec: AGES[price] }), [value, price]);
  const attempt = () => {
    const text = verdict.allowed
      ? t('allowed', { value: euro(value) })
      : t('refused', {
          reasons: format.list(verdict.reasons.map((r) => t(r, { limit: euro(LIMITS.maxValueEur), seconds: LIMITS.maxPriceAgeSec }))),
        });
    setLog((l) => [{ id: (l[0]?.id ?? 0) + 1, allowed: verdict.allowed, text }, ...l].slice(0, 3));
  };
  return { value, setValue, price, setPrice, log, verdict, attempt, euro };
}
type Gate = ReturnType<typeof useGate>;

export function GatePanel({ gate, onPush }: { gate: Gate; onPush: () => void }) {
  const t = useTranslations('gate');
  const { value, setValue, price, setPrice, log, euro } = gate;
  return (
    <>
      <h2 id="gate-title">{t('title')}</h2>
      <p>{t('text')}</p>
      <label className="field">
        <span>{t('value')} <b>{euro(value)}</b></span>
        <input type="range" aria-valuetext={euro(value)} min={500} max={20000} step={500} value={value} onChange={(e) => setValue(+e.target.value)} />
      </label>
      <fieldset className="field">
        <legend>{t('price')}</legend>
        <div className="choices">
          {AGES.map((age, i) => (
            <label key={i}>
              <input type="radio" name="price" checked={price === i} onChange={() => setPrice(i)} />
              <span>{age === null ? t('missing') : t('age', { seconds: age })}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="row">
        <button type="button" className="main" onClick={onPush}>{t('push')}</button>
      </div>
      <ol className="log" aria-live="polite">
        {log.map((l) => <li key={l.id}>{l.text}</li>)}
      </ol>
      <p className="small">{t('note')}</p>
    </>
  );
}

/** The gate drawn flat. `last` replays the latest attempt. */
export function GateFigure({ last }: { last?: { id: number; allowed: boolean } }) {
  return (
    <svg key={last?.id} viewBox="-1.5 -1.5 2.9 1.75" className="gate-figure" data-result={last && (last.allowed ? 'pass' : 'stop')} aria-hidden="true">
      <g transform="scale(1 -1)">
        <rect x="-1.5" y="-.12" width="2.9" height=".1" fill="#0a1c6b" />
        <rect x="-1.45" y={GATE_CUT - 0.08} width="1.05" height=".08" fill="#0a1c6b" />
        <g clipPath="url(#gate-low)"><Clay char="I" glaze="sun" /></g>
        <rect className="order" x="-1.25" y={GATE_CUT} width=".38" height=".38" rx=".05" fill="#1138d6" />
        <g className="lift"><g clipPath="url(#gate-top)"><Clay char="I" glaze="sun" /></g></g>
      </g>
    </svg>
  );
}

export default function GateDemo() {
  const gate = useGate();
  return (
    <div className="gate-demo">
      <Landing char="I"><GateFigure last={gate.log[0]} /></Landing>
      <section className="gate-panel" aria-labelledby="gate-title">
        <GatePanel gate={gate} onPush={gate.attempt} />
      </section>
    </div>
  );
}
