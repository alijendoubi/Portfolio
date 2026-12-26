import glyphs from './glyphs.json';

// Pure motion and layout maths. One unit is the height of a capital letter.
export type Point = { x: number; y: number };
export type Spring = { x: number; v: number };
export type Placed = { char: string; x: number; y: number; w: number; row: number };

export const spring = (x: number): Spring => ({ x, v: 0 });

/** Damped spring step. Sub-steps keep it stable when a frame is late. */
export function arrive(s: Spring, target: number, stiffness: number, damping: number, dt: number) {
  const steps = Math.min(12, Math.max(1, Math.ceil(dt / 0.008)));
  const h = Math.min(dt, 0.1) / steps;
  for (let i = 0; i < steps; i++) {
    s.v += (stiffness * (target - s.x) - damping * s.v) * h;
    s.x += s.v * h;
  }
  return s.x;
}

export const settled = (s: Spring, target: number) => Math.abs(s.x - target) < 1e-3 && Math.abs(s.v) < 1e-3;

export const rowsFor = (aspect: number) => (aspect < 0.85 ? ['ALI', 'JEN', 'DOUBI'] : ['ALI', 'JENDOUBI']);

/** Clear space between two letters, in letter heights. Enough to tip without touching. */
export const GAP = 0.17;

export function layoutName(rows: string[], rowPitch = 1.5) {
  const letters: Placed[] = [];
  const widthOf = (c: string) => glyphs[c as keyof typeof glyphs].w;
  const widths = rows.map((r) => [...r].reduce((sum, c) => sum + widthOf(c) + GAP, -GAP));
  const width = Math.max(...widths);
  const height = (rows.length - 1) * rowPitch + 1;
  rows.forEach((r, row) => {
    let x = -width / 2;
    for (const char of r) {
      const w = widthOf(char);
      letters.push({ char, x: x + w / 2, y: height / 2 - 1 - row * rowPitch, w, row });
      x += w + GAP;
    }
  });
  return { letters, width, height };
}

const HOP = 0.44;
const DROP = 0.7;
const GATE = 1.3;
const EXIT = 0.6;
/** Where the top half of the gate starts, measured from the letter's base. */
export const GATE_CUT = 0.42;
const GATE_SHIFT = 0.95;
/** Hops: one landing per letter before the gate, then one onto the ledge in front of it. */
const HOPS = 10;
export const TIMING = {
  hop: HOP, drop: DROP, gate: GATE, exit: EXIT, gateShift: GATE_SHIFT, hops: HOPS,
  total: DROP + HOPS * HOP + GATE + EXIT,
};

export type ParcelPose = Point & { stage: 'drop' | 'hop' | 'gate' | 'exit'; gateOpen: boolean; order: number };

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => t * t * (3 - 2 * t);

/** Position of one request `age` seconds after it is dropped. The parcel's own size is not included. */
export function parcelAt(age: number, letters: Placed[]): ParcelPose {
  const gate = letters[letters.length - 1];
  const gateX = gate.x + GATE_SHIFT;
  const ledge = { x: gate.x, y: gate.y + GATE_CUT };
  const stops = [...letters.slice(0, -1).map((l) => ({ x: l.x, y: l.y + 1 })), ledge];
  if (age < DROP) {
    const t = age / DROP;
    return { x: stops[0].x, y: stops[0].y + 2 * (1 - t * t), stage: 'drop', gateOpen: false, order: 0 };
  }
  const h = (age - DROP) / HOP;
  if (h < HOPS) {
    const i = Math.floor(h);
    const t = h - i;
    const [a, b] = [stops[i], stops[i + 1]];
    return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) + 1.4 * t * (1 - t), stage: 'hop', gateOpen: false, order: 0 };
  }
  const outX = gateX + 0.62;
  const g = (age - DROP - HOPS * HOP) / GATE;
  if (g < 1) {
    // Wait on the ledge while the check runs, then pass.
    const t = smooth(Math.max(0, (g - 0.4) / 0.6));
    return { x: lerp(ledge.x, outX, t), y: ledge.y, stage: 'gate', gateOpen: g > 0.25, order: t };
  }
  const t = Math.min(1, (age - DROP - HOPS * HOP - GATE) / EXIT);
  return { x: outX, y: lerp(ledge.y, gate.y - 0.42, t * t), stage: 'exit', gateOpen: t < 0.3, order: 1 };
}

// ---- the jam

/** The letter where something too big gets stuck: the N. */
export const JAM_LETTER = 5;
export const JAM_AT = DROP + JAM_LETTER * HOP;
/** Requests keep this far apart, in seconds, so two never share the gate. */
const SPACE = 0.9;
export type JamPhase = 'none' | 'jammed' | 'clearing' | 'cleared';
export const JAM = { land: 0.45, knocks: [2.5, 3, 3.5], clear: 4.1, end: 8 };

/** What a jam looks like `t` seconds after it started. Only the clock decides, so it always ends. */
export function jamPhase(t: number): JamPhase {
  if (t < 0 || t >= JAM.end) return 'none';
  return t < JAM.knocks[0] ? 'jammed' : t < JAM.clear ? 'clearing' : 'cleared';
}

/** Moves the requests on by `dt`, oldest first. While blocked, each waits on its own letter behind the one ahead. */
export function advance(ages: number[], dt: number, blocked: boolean) {
  let ahead = Infinity;
  return ages.map((age) => {
    // One that is already in the air towards the blocked letter still gets past.
    const waits = blocked && age <= JAM_AT - HOP + 1e-6;
    const limit = waits ? Math.min(JAM_AT, ahead) - HOP : ahead - SPACE;
    return (ahead = Math.max(age, Math.min(age + dt, limit)));
  });
}
/** Whether there is room for another request at the A. */
export const canDrop = (ages: number[], blocked: boolean) => ages.length === 0 || ages[ages.length - 1] > (blocked ? DROP + HOP : SPACE);

/** Where a scroll position `p` (in screens) is on a journey of `stops`: between stop `from` and the next, at `t`. */
export function legOf(p: number, stops: number) {
  const at = Math.max(0, Math.min(stops - 1, p));
  const from = Math.min(stops - 2, Math.floor(at));
  // The first and last part of each screen rest at the stop, so the words there can be read.
  return { from, t: smooth(Math.max(0, Math.min(1, (at - from - 0.15) / 0.7))) };
}

/** Keeps the part of an outline above (or below) a horizontal cut. Works for simple stems such as an I. */
export function splitAt<P extends Point>(outline: P[], cut: number, upper: boolean): Point[] {
  const inside = (p: Point) => (upper ? p.y >= cut : p.y <= cut);
  const out: Point[] = [];
  outline.forEach((b, i) => {
    const a = outline[(i + outline.length - 1) % outline.length];
    if (inside(a) !== inside(b)) out.push({ x: lerp(a.x, b.x, (cut - a.y) / (b.y - a.y)), y: cut });
    if (inside(b)) out.push({ x: b.x, y: b.y });
  });
  return out;
}
