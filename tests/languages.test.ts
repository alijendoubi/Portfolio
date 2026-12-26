import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { routing } from '@/i18n/routing';

type Tree = { [key: string]: string | Tree };
const flat = (o: Tree, at = ''): [string, string][] =>
  Object.entries(o).flatMap(([k, v]) => (typeof v === 'string' ? [[at + k, v] as [string, string]] : flat(v, `${at}${k}.`)));
const load = (locale: string) => new Map(flat(JSON.parse(readFileSync(`messages/${locale}.json`, 'utf8'))));
const english = load('en');
/** Names and types of the values a text needs, such as `{seconds, number}`. */
const slots = (text: string) => [...new Set([...text.matchAll(/\{(\w+)(?:, ?(\w+))?/g)].filter((m) => m[2] || text.includes(`{${m[1]}}`)).map((m) => `${m[1]}:${m[2] ?? ''}`))].sort();

// Names, and words Italian or French writes the same way. The two quotes stay in the language they were said in.
const SAME = {
  it: ['nav.menu', 'nav.home', 'hire.jobs.irobots.place', 'projects.labels.team', 'projects.bedly.name', 'projects.equilibrium.name', 'projects.makhzen.name', 'projects.agentic-fintech.name', 'quotes.bedly', 'quotes.vertalis', 'hire.skill.backend', 'hire.skill.frontend', 'services.step1', 'craft.size'],
  fr: ['nav.menu', 'nav.services', 'nav.contact', 'projects.bedly.name', 'projects.equilibrium.name', 'projects.makhzen.name', 'projects.agentic-fintech.name', 'quotes.bedly', 'quotes.vertalis', 'hire.skill.backend', 'hire.skill.frontend', 'services.title'],
};

it('Italian and French are switched on', () => expect(routing.locales).toEqual(['en', 'it', 'fr']));

for (const locale of ['it', 'fr'] as const) {
  describe(locale, () => {
    const own = load(locale);
    it('has the same keys as English', () => expect([...own.keys()].sort()).toEqual([...english.keys()].sort()));
    it('asks for the same values in every text', () => {
      for (const [key, text] of english) expect(slots(own.get(key)!), key).toEqual(slots(text));
    });
    it('has no empty text', () => expect([...own].filter(([, text]) => !text.trim())).toEqual([]));
    it('has no text left in English', () => {
      expect([...own].filter(([key, text]) => text === english.get(key)).map(([key]) => key).sort()).toEqual([...SAME[locale]].sort());
      const words = /\b(the|and|with|your|from|is|are|this|that|which|every)\b/i;
      expect([...own].filter(([key, text]) => !SAME[locale].includes(key) && words.test(text.replace(/\{.*?\}/g, '')))).toEqual([]);
    });
    it('keeps the paragraphs of the longer texts', () => {
      for (const [key, text] of english) expect(own.get(key)!.split('\n\n').length, key).toBe(text.split('\n\n').length);
    });
  });
}
