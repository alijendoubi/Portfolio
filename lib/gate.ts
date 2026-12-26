// A small simulation of three pre-trade controls from the Agentic Fintech Ecosystem (Aegis C08, C11 and
// its fail-closed rule). The limits are demo numbers. Nothing here talks to a broker.
export type Proposal = { valueEur: number; priceAgeSec: number | null };
export type Reason = 'too-large' | 'bad-amount' | 'stale-price' | 'no-price';
export type Verdict = { allowed: boolean; reasons: Reason[] };

export const LIMITS = { maxValueEur: 5000, maxPriceAgeSec: 5 };

export function decide({ valueEur, priceAgeSec }: Proposal): Verdict {
  const reasons: Reason[] = [];
  if (!(valueEur > 0 && valueEur < Infinity)) reasons.push('bad-amount');
  else if (valueEur > LIMITS.maxValueEur) reasons.push('too-large');
  if (priceAgeSec === null || !(priceAgeSec >= 0)) reasons.push('no-price');
  else if (priceAgeSec > LIMITS.maxPriceAgeSec) reasons.push('stale-price');
  return { allowed: reasons.length === 0, reasons };
}
