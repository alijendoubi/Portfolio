import { ViewTransition, type ReactNode } from 'react';
import glyphs from '@/scene/glyphs.json';
import { GATE_CUT, layoutName, type Placed } from '@/scene/motion';

// The painted letters as plain SVG, from the same outlines as the 3D name.
const star = Array.from({ length: 16 }, (_, i) => {
  const r = i % 2 ? 0.184 : 0.2404;
  return `${(0.5 + r * Math.cos((i * Math.PI) / 8)).toFixed(3)},${(0.5 + r * Math.sin((i * Math.PI) / 8)).toFixed(3)}`;
}).join(' ');

function Pattern({ id, base, paint }: { id: string; base: string; paint: string }) {
  return (
    <pattern id={id} width={1 / 3} height={1 / 3} patternUnits="userSpaceOnUse">
      <g transform="scale(0.33334)">
        <rect width="1" height="1" fill={base} />
        <path d="M0 0H1M0 0V1" stroke="#0a1c6b" strokeOpacity=".5" strokeWidth=".03" />
        <g fill="none" stroke={paint} strokeWidth=".04">
          <polygon points={star} />
          {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r=".24" />)}
        </g>
        <circle cx=".5" cy=".5" r=".055" fill={paint} />
      </g>
    </pattern>
  );
}

/** Shapes every painted letter on the page refers to. Rendered once, in the layout. */
export function TileDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        <Pattern id="tile-blue" base="#1138d6" paint="#f4f8ff" />
        <Pattern id="tile-sun" base="#f5b417" paint="#0a1c6b" />
        <Pattern id="tile-white" base="#f4f8ff" paint="#1138d6" />
        <clipPath id="gate-top"><rect x="-1" y={GATE_CUT} width="2" height="1" /></clipPath>
        <clipPath id="gate-low"><rect x="-1" y="-1" width="2" height={1 + GATE_CUT} /></clipPath>
        {Object.entries(glyphs).map(([char, g]) => (
          <path key={char} id={`g-${char}`} d={g.d.map(([type, ...n]) => type + n.join(' ')).join('')} />
        ))}
      </defs>
    </svg>
  );
}

const DEPTH = [6, 5, 4, 3, 2, 1];
const SIDE = { blue: '#0b2590', sun: '#a87a0c', white: '#c3d0ee' };
type Glaze = keyof typeof SIDE;
/** One painted letter with its side and the shadow it casts. */
export function Clay({ char, glaze = 'blue' }: { char: string; glaze?: Glaze }) {
  const href = `#g-${char}`;
  return (
    <>
      <g fill={SIDE[glaze]}>
        {DEPTH.map((i) => <use key={i} href={href} x={i * 0.013} y={i * 0.007} />)}
      </g>
      <use href={href} fill={`url(#tile-${glaze})`} />
    </>
  );
}
const Shadow = ({ char }: { char: string }) => <use href={`#g-${char}`} x=".2" y="-.24" className="cast" />;

/** What is inside keeps its name from page to page, so the browser can move it there. */
export const Traveller = ({ name, children }: { name: string; children: ReactNode }) => <ViewTransition name={name} share="letter" default="none">{children}</ViewTransition>;
/** The letter at the top of its own page. It arrives from the list of projects or from the 3D scene. */
export const Landing = ({ char, children }: { char: string; children: ReactNode }) => (
  <Traveller name={`station-${char}`}><div data-letter={char}><Traveller name={`letter-${char}`}>{children}</Traveller></div></Traveller>
);

export function Letter({ char, glaze = char === 'I' ? 'sun' : 'blue' }: { char: string; glaze?: Glaze }) {
  const w = glyphs[char as keyof typeof glyphs].w;
  return (
    <svg viewBox={`${-w / 2 - 0.03} -1.1 ${w + 0.27} 1.62`} className="letter" aria-hidden="true">
      <g transform="scale(1 -1)">
        <Shadow char={char} />
        <g className="clay"><Clay char={char} glaze={glaze} /></g>
      </g>
    </svg>
  );
}

export function GlazedName({ rows, className }: { rows: string[]; className: string }) {
  const { letters, width, height } = layoutName(rows);
  const at = (l: Placed) => `translate(${l.x} ${l.y})`;
  return (
    <svg viewBox={`${-width / 2 - 0.02} ${-height / 2 - 0.08} ${width + 0.26} ${height + 0.62}`} className={className} aria-hidden="true">
      <g transform="scale(1 -1)">
        {letters.map((l, i) => <g key={i} transform={at(l)}><Shadow char={l.char} /></g>)}
        {letters.map((l, i) => (
          <g key={i} transform={at(l)} data-letter={i < 3 ? undefined : l.char}>
            <Clay char={l.char} glaze={i === letters.length - 1 ? 'sun' : 'blue'} />
            <rect x={-l.w / 2} width={l.w} height={1} fill="transparent" />
          </g>
        ))}
      </g>
    </svg>
  );
}
