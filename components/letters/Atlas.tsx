'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import atlas from '@/content/atlas.json';

type Relation = 'caused_by' | 'risk_factor_for' | 'participates_in' | 'studies_condition' | 'represents' | 'funds';
const total = atlas.links.length;

export function useAtlas() {
  const [link, setLink] = useState(0);
  return { link, step: (by: number) => setLink((i) => (i + by + total) % total) };
}
type Atlas = ReturnType<typeof useAtlas>;
export const endsOf = (link: number) => [atlas.nodes[atlas.links[link].from].label, atlas.nodes[atlas.links[link].to].label];

export function AtlasPanel({ link, step }: Atlas) {
  const t = useTranslations('atlas');
  const { relation, source, url } = atlas.links[link];
  const [from, to] = endsOf(link);
  return (
    <>
      <h2 id="O-title">{t('title')}</h2>
      <p>{t('text')}</p>
      <div className="link" aria-live="polite">
        {/* The names stay in the language of the data. */}
        <p><b lang="en">{from}</b> {t(relation as Relation)} <b lang="en">{to}</b></p>
        <p className="small">{t('source')} <a href={url}>{source}</a></p>
      </div>
      <div className="row">
        <button type="button" className="main" onClick={() => step(1)}>{t('next')}</button>
        <button type="button" className="plain" onClick={() => step(-1)}>{t('previous')}</button>
      </div>
      <p className="small">{t('count', { index: link + 1, total })}. {t('note')}</p>
    </>
  );
}

/** The same map, drawn flat for the simple view. */
export function AtlasFigure({ link }: Atlas) {
  const at = (i: number) => atlas.nodes[i].at;
  const { from, to } = atlas.links[link];
  return (
    <svg viewBox="-1.1 -1.1 2.2 2.2" className="map" aria-hidden="true">
      <g transform="scale(1 -1)">
        {atlas.links.map((l, i) => <line key={i} x1={at(l.from)[0]} y1={at(l.from)[1]} x2={at(l.to)[0]} y2={at(l.to)[1]} />)}
        <line className="on" x1={at(from)[0]} y1={at(from)[1]} x2={at(to)[0]} y2={at(to)[1]} />
        {atlas.nodes.map((n, i) => <circle key={n.label} cx={n.at[0]} cy={n.at[1]} r=".065" className={i === from || i === to ? 'on' : n.type} />)}
      </g>
    </svg>
  );
}
