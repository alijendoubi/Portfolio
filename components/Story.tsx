'use client';

import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';
import { Component, useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { GateFigure, GatePanel, useGate } from '@/components/Gate';
import { AtlasFigure, AtlasPanel, endsOf, useAtlas } from '@/components/letters/Atlas';
import { BedlyFigure, BedlyPanel, useBedly, useWeek } from '@/components/letters/Bedly';
import { RentalFigure, RentalPanel, useRental } from '@/components/letters/Rental';
import { StockFigure, StockPanel, useStock } from '@/components/letters/Stock';
import { Letter, Traveller } from '@/components/Tiles';
import { Link } from '@/i18n/navigation';
import { readSound, serverSound, setSound, subscribeSound } from '@/lib/sound';
import { KINDS } from '@/lib/stations';
import { readView, serverView, setView, subscribeView } from '@/lib/view';
import type { StationKey } from '@/scene/machine';
import type { JamPhase } from '@/scene/motion';

const World = dynamic(() => import('@/scene/World'), { ssr: false });

const STILL = '(prefers-reduced-motion: reduce)';
const watchStill = (cb: () => void) => {
  const m = matchMedia(STILL);
  m.addEventListener('change', cb);
  return () => m.removeEventListener('change', cb);
};
const MACHINE = 1;
/** Stop 0 is the name, stop 1 the machine. The letters with a project follow. */
const FIRST = 2;

/** If the 3D cannot start, the page switches to the simple view. */
class Quiet extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    setView('simple', false);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function Switch({ on, set, children }: { on: boolean; set: (on: boolean) => void; children: ReactNode }) {
  return <button type="button" className="switch" role="switch" aria-checked={on} onClick={() => set(!on)}><i aria-hidden="true" />{children}</button>;
}

type Project = { letter: StationKey; slug: string; name: string };

/** The opening. `children` is the painted name, which shows until the 3D is ready and stays in the simple view. */
export default function Story({ projects, children }: { projects: Project[]; children: ReactNode }) {
  const t = useTranslations('story');
  const mailText = useTranslations('rental');
  const stockText = useTranslations('stock');
  const week = useWeek();
  const full = useSyncExternalStore(subscribeView, readView, serverView) === 'full';
  const sound = useSyncExternalStore(subscribeSound, readSound, serverSound);
  const still = useSyncExternalStore(watchStill, () => matchMedia(STILL).matches, () => false);
  const [mode, setMode] = useState(0);
  const [ready, setReady] = useState(false);
  const [engaged, setEngaged] = useState(false);
  // On touchscreens keep the painted name until the first gesture. Desktop
  // needs the canvas immediately for hover and drag.
  useEffect(() => {
    if (!full || engaged) return;
    const start = () => setEngaged(true);
    if (!matchMedia('(pointer: coarse)').matches || scrollY > 0) {
      const frame = requestAnimationFrame(start);
      return () => cancelAnimationFrame(frame);
    }
    const events = ['pointerdown', 'keydown', 'scroll'];
    events.forEach(event => addEventListener(event, start, { passive: true }));
    return () => events.forEach(event => removeEventListener(event, start));
  }, [full, engaged]);
  const [pushes, setPushes] = useState(0);
  const [jams, setJams] = useState(0);
  const [jam, setJam] = useState<JamPhase>('none');
  const [xray, setXray] = useState(false);
  const [covers, setCovers] = useState<number[]>([]);
  const [ending, setEnding] = useState(false);
  const gate = useGate();
  const rental = useRental();
  const bedly = useBedly();
  const atlas = useAtlas();
  const stock = useStock();
  const last = FIRST + projects.length - 1;

  const stage = useRef<HTMLDivElement>(null);
  const letters = useRef<HTMLElement>(null);
  const ghost = useRef<HTMLDivElement>(null);
  const tags = useRef<HTMLDivElement>(null);
  const stats = useRef<HTMLOutputElement>(null);
  const overlay = useCallback(() => ({ letters: letters.current, ghost: ghost.current, tags: tags.current, stats: stats.current }), []);

  // Scrolling is the only thing that moves the story. The lever, the letters and the buttons scroll too.
  const at = useCallback(() => scrollY / (stage.current?.offsetHeight || 1), []);
  const returnTo = useRef<number | null>(null);
  // A fast Back can restore scroll while the shorter case study is still mounted.
  // Keep the intended stop on the home history entry until the stage exists again.
  useEffect(() => {
    const stop = history.state?.portfolioStop;
    if (!full || !Number.isInteger(stop) || stop < FIRST || stop > last) return;
    const frame = requestAnimationFrame(() => {
      if (!stage.current) return;
      history.replaceState({ ...history.state, portfolioStop: null }, '');
      scrollTo({ top: stop * stage.current.offsetHeight, behavior: 'instant' });
      const link = stage.current.querySelector<HTMLElement>(`.part-${stop}[data-on=true] .onward a`);
      if (link) link.focus({ preventScroll: true });
      else {
        returnTo.current = stop;
        setMode(stop);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [full, last]);
  useEffect(() => {
    if (returnTo.current !== mode) return;
    returnTo.current = null;
    stage.current?.querySelector<HTMLElement>(`.part-${mode} .onward a`)?.focus({ preventScroll: true });
  }, [mode]);
  useEffect(() => {
    if (!full) return;
    const read = () => setMode(Math.max(0, Math.min(last, Math.round(at()))));
    const measure = () => {
      const el = stage.current;
      if (!el?.offsetHeight) return;
      read();
      setCovers([...el.querySelectorAll<HTMLElement>('.part')].map((p) => (p.offsetHeight + 16) / el.offsetHeight));
    };
    measure();
    const observer = new ResizeObserver(measure);
    stage.current!.querySelectorAll('.part').forEach((panel) => observer.observe(panel));
    addEventListener('scroll', read, { passive: true });
    addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      removeEventListener('scroll', read);
      removeEventListener('resize', measure);
    };
  }, [full, at, last]);

  // When a button takes the visitor to another stop, the keyboard follows.
  const follow = useRef(false);
  const go = useCallback((to: number, focus = true) => {
    follow.current = focus;
    scrollTo({ top: to * stage.current!.offsetHeight, behavior: still ? 'instant' : 'smooth' });
  }, [still]);
  const goal = useRef(0);
  const travel = (to: number) => {
    goal.current = to;
    go(to);
  };
  useEffect(() => {
    if (!follow.current || mode !== goal.current) return;
    follow.current = false;
    stage.current!.querySelector<HTMLElement>(`.part-${mode}`)?.focus({ preventScroll: true });
  }, [mode]);

  // Each letter shows what it does once, the first time you arrive.
  const played = useRef(new Set<string>());
  const manual = useRef(new Set<string>());
  const key = projects[mode - FIRST]?.letter;
  const { send } = rental;
  const { reserve } = bedly;
  useEffect(() => {
    if (!full || !ready || !key || played.current.has(key)) return;
    const demo: Partial<Record<StationKey, (() => void)[]>> = { J: KINDS.map((kind) => () => send(kind)), E: [() => reserve(0, 1)] };
    const timers = (demo[key] ?? []).map((act, i) => setTimeout(() => {
      if (manual.current.has(key)) return;
      played.current.add(key);
      act();
    }, 900 + i * 650));
    return () => timers.forEach(clearTimeout);
  }, [full, ready, key, send, reserve]);

  // One canvas serves the opening and the closing scene. It moves to whichever is on screen.
  const [host] = useState(() => (typeof document === 'undefined' ? null : Object.assign(document.createElement('div'), { className: 'canvas-host' })));
  useEffect(() => {
    if (!full) return;
    const slot = document.getElementById('finale')!;
    const seen = new IntersectionObserver(([e]) => setEnding(e.isIntersecting));
    seen.observe(slot);
    return () => seen.disconnect();
  }, [full]);
  useEffect(() => {
    if (!full || !host) return;
    (ending ? document.getElementById('finale')! : stage.current!).prepend(host);
    return () => host.remove();
  }, [full, host, ending]);
  const finale = useCallback(() => {
    if (!ending) return null;
    const { top, height } = document.getElementById('finale')!.getBoundingClientRect();
    return Math.max(0, Math.min(1, (innerHeight - top) / Math.min(height, innerHeight)));
  }, [ending]);

  const demo = {
    mail: rental.mail, nights: bedly.nights, crates: stock.crates, link: atlas.link, allowed: gate.verdict.allowed,
    words: { kinds: KINDS.map((k) => mailText(k)), week, days: (days: number) => stockText('days', { days }) },
    onNight: (channel: number, night: number) => {
      manual.current.add('E');
      bedly.reserve(channel, night);
    }, onAttempt: gate.attempt,
  };
  const drawn = full && ready;
  const part = (m: number) => ({
    className: `part part-${m} ${m >= FIRST ? 'station' : ''}`, inert: full && mode !== m, 'data-on': mode === m, tabIndex: -1,
  });
  const panels: Record<StationKey, [figure: ReactNode, panel: ReactNode]> = {
    J: [<RentalFigure key="f" {...rental} />, <RentalPanel key="p" {...rental} />],
    E: [<BedlyFigure key="f" {...bedly} />, <BedlyPanel key="p" {...bedly} />],
    O: [<AtlasFigure key="f" {...atlas} />, <AtlasPanel key="p" {...atlas} />],
    B: [<StockFigure key="f" {...stock} />, <StockPanel key="p" {...stock} />],
    I: [null, <GatePanel key="p" gate={gate} onPush={() => (drawn ? setPushes((n) => n + 1) : gate.attempt())} />],
  };

  return (
    <div className="story" data-xray={xray}>
      <div className="stage" ref={stage} data-mode={mode}>
        <div className="name" data-hidden={drawn || mode > 0} onClick={(event) => {
          // A first tap can land on the painted name while WebGL is loading.
          if (!full || drawn || mode !== 0) return;
          const letter = (event.target as Element).closest('[data-letter]')?.getAttribute('data-letter');
          const index = projects.findIndex(project => project.letter === letter);
          if (index >= 0) travel(FIRST + index);
        }}>{children}</div>
        {full && engaged && host && createPortal(
          <Quiet>
            <World
              at={at} finale={finale} mode={ending ? 0 : mode} still={still} covers={covers} demo={demo} pushes={pushes} jams={jams} xray={xray} overlay={overlay}
              stats={(fps, draws, triangles) => t('stats', { fps, draws, triangles })}
              onLever={() => go(mode === 0 ? MACHINE : 0, false)}
              onLetter={(letter) => travel(FIRST + projects.findIndex((p) => p.letter === letter))}
              onJam={setJam} onReady={() => setReady(true)}
            />
          </Quiet>,
          host,
        )}

        {/* The name is the menu. In 3D each link lies on its letter. */}
        <nav className="letters" ref={letters} aria-label={t('letters')} data-placed={drawn && mode === 0}>
          {projects.map(({ letter, slug, name }, i) => (
            <Link
              key={letter} href={`/work/${slug}`} data-key={letter} aria-current={mode === FIRST + i ? 'step' : undefined}
              onClick={(e) => {
                if (!full || e.metaKey || e.ctrlKey || e.shiftKey) return;
                e.preventDefault();
                travel(FIRST + i);
              }}
            >
              <b>{letter}</b> <span>{name}</span>
            </Link>
          ))}
        </nav>

        <section {...part(0)} aria-label={t('intro')}>
          <p className="lead">{t('lead')}</p>
          <p>{t('text')}</p>
          <div className="row">
            <button type="button" className="main only-full" onClick={() => travel(MACHINE)}>{t('lever')}</button>
            <a className="plain" href="#work">{t('seeWork')}</a>
          </div>
          {drawn && <p className="hint">{t('lettersHint')} {t('hint')}</p>}
        </section>

        <section {...part(MACHINE)} aria-label={t('machine')}>
          <p className="lead">{t('machineLead')}</p>
          <div className="row">
            <button type="button" className="main" onClick={() => travel(FIRST)}>{t('follow')}</button>
            <button type="button" className="main sun" disabled={!drawn || jam === 'jammed' || jam === 'clearing'} onClick={() => setJams((n) => n + 1)}>{t('jam')}</button>
            <button type="button" className="plain" onClick={() => travel(last)}>{t('toGate')}</button>
            <button type="button" className="plain" onClick={() => travel(0)}>{t('stop')}</button>
          </div>
          <p className="jam" role="status" data-phase={jam}>{jam !== 'none' && t(jam)}</p>
        </section>

        {projects.map(({ letter, slug }, i) => (
          <section key={letter} {...part(FIRST + i)} aria-labelledby={letter === 'I' ? 'gate-title' : `${letter}-title`}
            onClickCapture={() => manual.current.add(letter)} onChangeCapture={() => manual.current.add(letter)}>
            <div className="only-simple flat">
              {letter === 'I' ? <GateFigure last={gate.log[0]} /> : <><Letter char={letter} />{panels[letter][0]}</>}
            </div>
            <div>
              {panels[letter][1]}
              <div className="row onward">
                <Link
                  className="plain" href={`/work/${slug}`}
                  // The painted letter takes over from the 3D one for the trip to its page.
                  onNavigate={() => {
                    if (!full) return;
                    history.replaceState({ ...history.state, portfolioStop: FIRST + i }, '');
                    ghost.current?.toggleAttribute('data-leaving', true);
                  }}
                >
                  {t('read')}
                </Link>
                {i < projects.length - 1 && <button type="button" className="plain only-full" onClick={() => travel(FIRST + i + 1)}>{t('next')}</button>}
              </div>
            </div>
          </section>
        ))}

        {drawn && key && (
          <Traveller key={key} name={`station-${key}`}>
            <div className="ghost" ref={ghost} data-key={key} aria-hidden="true"><Letter char={key} glaze={key === 'I' ? 'sun' : 'white'} /></div>
          </Traveller>
        )}
        {full && (
          <div className="tags" ref={tags} aria-hidden="true" lang="en">{endsOf(atlas.link).map((name, i) => <span key={i}><b>{name}</b></span>)}</div>
        )}
        {full && (
          <div className="tools" role="group" aria-label={t('tools')}>
            <Switch on={xray} set={setXray}>{t('xray')}</Switch>
            <Switch on={sound} set={setSound}>{t('sound')}</Switch>
            <output ref={stats} aria-live="off" hidden={!xray} />
          </div>
        )}
      </div>
    </div>
  );
}
