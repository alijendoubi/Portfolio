import { describe, expect, it } from 'vitest';
import { advance, arrive, canDrop, GAP, jamPhase, layoutName, legOf, parcelAt, rowsFor, settled, splitAt, spring, TIMING } from '@/scene/motion';

describe('spring', () => {
  it('returns to rest after a hit', () => {
    const s = spring(0);
    s.v = 12;
    for (let i = 0; i < 600; i++) arrive(s, 0, 90, 6, 1 / 60);
    expect(settled(s, 0)).toBe(true);
  });
  it('stays stable when a frame takes a whole second', () => {
    const s = spring(0);
    s.v = 20;
    for (let i = 0; i < 60; i++) {
      arrive(s, 0, 220, 6, 1);
      expect(Math.abs(s.x)).toBeLessThan(5);
    }
  });
});

describe('name layout', () => {
  for (const aspect of [2.2, 1.6, 0.46]) {
    const { letters, width, height } = layoutName(rowsFor(aspect));
    it(`spells the name in reading order at aspect ${aspect}`, () => {
      expect(letters.map((l) => l.char).join('')).toBe('ALIJENDOUBI');
      for (let i = 1; i < letters.length; i++) {
        const a = letters[i - 1], b = letters[i];
        if (a.row === b.row) expect(b.x - b.w / 2).toBeCloseTo(a.x + a.w / 2 + GAP);
        else expect(b.y).toBeLessThan(a.y);
      }
    });
    it(`is centred at aspect ${aspect}`, () => {
      expect(Math.min(...letters.map((l) => l.x - l.w / 2))).toBeCloseTo(-width / 2);
      expect(Math.min(...letters.map((l) => l.y))).toBeCloseTo(-height / 2);
    });
  }
});

describe('parcel path', () => {
  const { letters } = layoutName(rowsFor(1.6));
  it('starts above the A and lands on every letter before the gate, in order', () => {
    const start = parcelAt(0, letters);
    expect(start.x).toBeCloseTo(letters[0].x);
    expect(start.y).toBeGreaterThan(letters[0].y + 1.5);
    for (let i = 0; i < letters.length - 1; i++) {
      const p = parcelAt(TIMING.drop + i * TIMING.hop, letters);
      expect(p.x).toBeCloseTo(letters[i].x);
      expect(p.y).toBeCloseTo(letters[i].y + 1);
    }
  });
  it('passes the gate only while the gate is told to be open', () => {
    const gate = letters[letters.length - 1];
    for (let t = 0; t < TIMING.total; t += 0.01) {
      const p = parcelAt(t, letters);
      if (p.stage === 'gate' && Math.abs(p.x - (gate.x + TIMING.gateShift)) < 0.2) expect(p.gateOpen).toBe(true);
    }
  });
  it('never jumps', () => {
    let prev = parcelAt(0, letters);
    for (let t = 0.005; t < TIMING.total; t += 0.005) {
      const p = parcelAt(t, letters);
      expect(Math.hypot(p.x - prev.x, p.y - prev.y)).toBeLessThan(0.12);
      prev = p;
    }
  });
});

describe('splitAt', () => {
  const square = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }];
  it('cuts an outline into a lower and an upper half', () => {
    const ys = (up: boolean) => splitAt(square, 0.4, up).map((p) => p.y);
    expect([Math.min(...ys(false)), Math.max(...ys(false))]).toEqual([0, 0.4]);
    expect([Math.min(...ys(true)), Math.max(...ys(true))]).toEqual([0.4, 1]);
  });
});

describe('camera journey', () => {
  it('rests at each stop, and only moves forward in between', () => {
    for (const p of [0, 1, 1.1, 3.9, 6]) expect(legOf(p, 7).t % 1).toBe(0);
    let last = -1;
    for (let p = 0; p <= 6; p += 0.01) {
      const { from, t } = legOf(p, 7);
      expect(from + t).toBeGreaterThanOrEqual(last);
      last = from + t;
    }
    expect(last).toBe(6);
  });
  it('stays inside the journey when the page scrolls past it', () => {
    expect(legOf(-2, 7)).toEqual({ from: 0, t: 0 });
    expect(legOf(40, 7)).toEqual({ from: 5, t: 1 });
  });
});

describe('jam', () => {
  const run = (jamAt: number, dt: number) => {
    let ages: number[] = [], drop = 0, dropped = 0, out = 0, worst = Infinity, back = 0, fast = 0;
    for (let t = 0; t < 40; t += dt) {
      const phase = jamPhase(t - jamAt);
      const blocked = phase === 'jammed' || phase === 'clearing';
      drop += dt;
      if (drop > 1.15 && canDrop(ages, blocked) && t < 25) { ages.push(0); dropped++; drop = 0; }
      const next = advance(ages, dt, blocked);
      next.forEach((a, i) => {
        // Kept as extremes and checked once per run: one expect per request and frame takes seconds.
        back = Math.min(back, a - ages[i]);
        fast = Math.max(fast, a - ages[i] - dt);
        if (i) worst = Math.min(worst, next[i - 1] - a);
      });
      out += next.filter((a) => a >= TIMING.total).length;
      ages = next.filter((a) => a < TIMING.total);
    }
    return { dropped, out, worst, back, fast };
  };
  it('always clears, loses nothing and keeps the order, wherever and whenever it happens', () => {
    for (let i = 0; i < 60; i++) {
      const { dropped, out, worst, back, fast } = run(3 + i * 0.13, i % 3 ? 1 / 60 : 1 / 17);
      expect(dropped).toBeGreaterThan(5);
      expect(out).toBe(dropped);
      expect(back).toBe(0);
      expect(fast).toBeLessThan(1e-9);
      expect(worst).toBeGreaterThan(TIMING.hop - 0.1);
    }
  });
  it('goes through every phase in order and ends', () => {
    const seen = Array.from({ length: 300 }, (_, i) => jamPhase(i / 25 - 1)).filter((p, i, a) => p !== a[i - 1]);
    expect(seen).toEqual(['none', 'jammed', 'clearing', 'cleared', 'none']);
  });
});
