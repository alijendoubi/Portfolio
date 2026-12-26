import { describe, expect, it } from 'vitest';
import { decide, LIMITS } from '@/lib/gate';

const ok = { valueEur: 1200, priceAgeSec: 2 };

describe('risk gate', () => {
  it('allows an order inside every limit', () => {
    expect(decide(ok)).toEqual({ allowed: true, reasons: [] });
  });
  it('allows exactly the limit and refuses one euro more', () => {
    expect(decide({ ...ok, valueEur: LIMITS.maxValueEur }).allowed).toBe(true);
    expect(decide({ ...ok, valueEur: LIMITS.maxValueEur + 1 }).allowed).toBe(false);
  });
  it('refuses a stale price', () => {
    expect(decide({ ...ok, priceAgeSec: LIMITS.maxPriceAgeSec + 1 }).reasons).toEqual(['stale-price']);
  });
  it('refuses when it cannot verify the price', () => {
    expect(decide({ ...ok, priceAgeSec: null }).reasons).toEqual(['no-price']);
  });
  it('lists every violation, not only the first', () => {
    expect(decide({ valueEur: 9e9, priceAgeSec: null }).reasons).toEqual(['too-large', 'no-price']);
  });
  it('fails closed on every number that is not a real amount', () => {
    for (const bad of [NaN, Infinity, -Infinity, 0, -1]) {
      expect(decide({ ...ok, valueEur: bad }).allowed).toBe(false);
    }
    for (const bad of [NaN, Infinity, -1]) {
      expect(decide({ ...ok, priceAgeSec: bad }).allowed).toBe(false);
    }
  });
  it('never allows anything over a limit, for 5,000 random orders', () => {
    for (let i = 0; i < 5000; i++) {
      const p = { valueEur: Math.random() * 20000 - 500, priceAgeSec: Math.random() < 0.1 ? null : Math.random() * 60 };
      const inside = p.valueEur > 0 && p.valueEur <= LIMITS.maxValueEur && p.priceAgeSec !== null && p.priceAgeSec <= LIMITS.maxPriceAgeSec;
      expect(decide(p).allowed).toBe(inside);
    }
  });
});
