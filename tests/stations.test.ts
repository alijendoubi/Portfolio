import { describe, expect, it } from 'vitest';
import atlas from '@/content/atlas.json';
import { book, CHANNELS, deliver, NIGHTS, stateOf, type Crate, type Night } from '@/lib/stations';

describe('Bedly: one booking, three calendars', () => {
  const empty: Night[] = Array(NIGHTS).fill(null);
  it('blocks the same nights on the other two channels', () => {
    const { nights, ok } = book(empty, 1, 2);
    expect(ok).toBe(true);
    for (let c = 0; c < CHANNELS; c++) for (const n of [2, 3]) expect(stateOf(nights[n], c)).toBe(c === 1 ? 'taken' : 'blocked');
    expect(nights.filter(Boolean)).toHaveLength(2);
  });
  it('refuses a stay that touches a taken night, on every channel, and changes nothing', () => {
    const { nights } = book(empty, 0, 2);
    for (let c = 0; c < CHANNELS; c++) for (const from of [1, 2, 3]) expect(book(nights, c, from)).toEqual({ nights, ok: false });
  });
  it('refuses a stay that runs past the week', () => expect(book(empty, 0, NIGHTS - 1).ok).toBe(false));
  it('never sells a night twice, for 2,000 random bookings', () => {
    let nights = empty;
    for (let i = 0; i < 2000; i++) {
      const before = nights;
      nights = book(nights, i % CHANNELS, Math.floor(Math.random() * NIGHTS)).nights;
      before.forEach((n, j) => n !== null && expect(nights[j]).toBe(n));
      if (i % 9 === 0) nights = empty;
    }
  });
});

describe('Makhzen: first to expire, first out', () => {
  it('keeps the shelf in order whatever arrives', () => {
    for (let run = 0; run < 200; run++) {
      let shelf: Crate[] = [];
      for (let id = 0; id < 8; id++) shelf = deliver(shelf, { id, product: 'milk', days: 1 + Math.floor(Math.random() * 5) });
      expect(shelf.map((c) => c.days)).toEqual(shelf.map((c) => c.days).sort((a, b) => a - b));
      // Same date: the one that came first leaves first.
      shelf.slice(1).forEach((c, i) => c.days === shelf[i].days && expect(c.id).toBeGreaterThan(shelf[i].id));
    }
  });
});

describe('Equilibrium: the links on the ring', () => {
  it('each join two known entries and name a source with an address', () => {
    expect(atlas.links.length).toBeGreaterThan(12);
    for (const l of atlas.links) {
      expect(atlas.nodes[l.from] && atlas.nodes[l.to]).toBeTruthy();
      expect(l.source).toBeTruthy();
      expect(l.url).toMatch(/^https:\/\//);
    }
  });
});
