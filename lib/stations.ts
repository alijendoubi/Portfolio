// The rules behind the letters E and B. The 3D, the drawings and the tests all use them.
export const CHANNELS = 3;
export const NIGHTS = 7;
export const STAY = 2;
/** The channel that sold a night, or nothing. One list for all channels, so they cannot disagree. */
export type Night = { channel: number } | null;

export function book(nights: Night[], channel: number, from: number): { nights: Night[]; ok: boolean } {
  const wanted = nights.slice(from, from + STAY);
  if (wanted.length < STAY || wanted.some((n) => n !== null)) return { nights, ok: false };
  return { nights: nights.map((n, i) => (i >= from && i < from + STAY ? { channel } : n)), ok: true };
}
export const stateOf = (night: Night, channel: number) => (night === null ? 'free' : night.channel === channel ? 'taken' : 'blocked');

export const PRODUCTS = ['cream', 'milk', 'basil', 'tomatoes', 'eggs', 'butter'] as const;
export type Crate = { id: number; product: (typeof PRODUCTS)[number]; days: number };
export const SHELF = 6;
/** The crate that expires first is always at the front. Same date: first in, first out. */
export const deliver = (shelf: Crate[], crate: Crate) => [...shelf, crate].sort((a, b) => a.days - b.days || a.id - b.id);

export const KINDS = ['guest', 'booking', 'cleaning'] as const;
export type Mail = { id: number; kind: (typeof KINDS)[number] };
