'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { useCallback, useMemo, useRef, useState } from 'react';
import { book, CHANNELS, NIGHTS, STAY, stateOf, type Night } from '@/lib/stations';

const FREE: Night[] = Array(NIGHTS).fill(null);

/** The days of a week, from Monday, in the visitor's language. */
export function useWeek(weekday: 'short' | 'long' = 'short') {
  const format = useFormatter();
  return useMemo(() => FREE.map((_, i) => format.dateTime(new Date(Date.UTC(2024, 0, 1 + i, 12)), { weekday, timeZone: 'UTC' })), [format, weekday]);
}

export function useBedly() {
  const [nights, setNights] = useState(FREE);
  const [channel, setChannel] = useState(0);
  const [from, setFrom] = useState(1);
  const [log, setLog] = useState<{ id: number; kind: 'booked' | 'refused' | 'cleared'; channel: number } | null>(null);
  const latest = useRef(nights);
  const say = (kind: 'booked' | 'refused' | 'cleared', on: number) => setLog((l) => ({ id: (l?.id ?? 0) + 1, kind, channel: on + 1 }));
  const reserve = useCallback((on: number, night: number) => {
    const { nights: after, ok } = book(latest.current, on, night);
    setChannel(on);
    setFrom(night);
    setNights((latest.current = after));
    say(ok ? 'booked' : 'refused', on);
  }, []);
  const clear = () => {
    setNights((latest.current = FREE));
    say('cleared', 0);
  };
  return { nights, channel, setChannel, from, setFrom, log, reserve, clear };
}
type Bedly = ReturnType<typeof useBedly>;

export function BedlyPanel({ channel, setChannel, from, setFrom, log, reserve, clear }: Bedly) {
  const t = useTranslations('bedly');
  const week = useWeek();
  return (
    <>
      <h2 id="E-title">{t('title')}</h2>
      <p>{t('text')}</p>
      <fieldset className="field">
        <legend>{t('channel')}</legend>
        <div className="choices">
          {Array.from({ length: CHANNELS }, (_, i) => (
            <label key={i}><input type="radio" name="channel" checked={channel === i} onChange={() => setChannel(i)} /><span>{i + 1}</span></label>
          ))}
        </div>
      </fieldset>
      <fieldset className="field">
        <legend>{t('nights')}</legend>
        <div className="choices tight">
          {week.slice(0, NIGHTS - STAY + 1).map((day, i) => (
            <label key={day}><input type="radio" name="night" checked={from === i} onChange={() => setFrom(i)} /><span>{day}</span></label>
          ))}
        </div>
      </fieldset>
      <div className="row">
        <button type="button" className="main" onClick={() => reserve(channel, from)}>{t('book')}</button>
        <button type="button" className="plain" onClick={clear}>{t('clear')}</button>
      </div>
      <p className="log" aria-live="polite">{log && <span key={log.id}>{t(log.kind, { channel: log.channel })}</span>}</p>
      <p className="small">{t('note')}</p>
    </>
  );
}

/** The three calendars, drawn flat for the simple view. */
export function BedlyFigure({ nights }: Bedly) {
  const t = useTranslations('bedly');
  const short = useWeek();
  return (
    <table className="week">
      <thead><tr><td />{short.map((day) => <th key={day} scope="col">{day}</th>)}</tr></thead>
      <tbody>
        {Array.from({ length: CHANNELS }, (_, c) => (
          <tr key={c}>
            <th scope="row"><span className="sr-only">{t('channel')} </span>{c + 1}</th>
            {nights.map((night, n) => {
              const state = stateOf(night, c);
              return <td key={n} data-state={state}><span className="sr-only">{t(state)}</span></td>;
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
