import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { JOBS } from '@/content/cv';
import { PROJECTS } from '@/content/projects';
import { routing } from '@/i18n/routing';
import en from '@/messages/en.json';

type Tree = { [key: string]: string | Tree };
const flat = (o: Tree, at = ''): string[] => Object.entries(o).flatMap(([k, v]) => (typeof v === 'string' ? [at + k] : flat(v, `${at}${k}.`)));
const load = (locale: string) => JSON.parse(readFileSync(`messages/${locale}.json`, 'utf8')) as Tree;
const keys = new Set(flat(en));

// These keys are put together from content/, so the compiler cannot check them.
describe('text for the content', () => {
  for (const p of PROJECTS) {
    it(`${p.slug} has every text it lists`, () => {
      const wanted = ['name', 'line', 'status', ...p.sections, ...Array.from({ length: p.points }, (_, i) => `point${i + 1}`), ...(p.image ? ['alt', 'caption'] : [])];
      expect(wanted.filter((k) => !keys.has(`projects.${p.slug}.${k}`))).toEqual([]);
    });
  }
  it('every job has its points', () => {
    for (const j of JOBS) for (let i = 1; i <= j.points; i++) expect(keys).toContain(`hire.jobs.${j.id}.point${i}`);
  });
  it('every language that is switched on has the same keys as English', () => {
    for (const locale of routing.locales) expect(flat(load(locale)).sort()).toEqual([...keys].sort());
  });
});

describe('the letters that hold a project', () => {
  it('appear in the name, in this order', () => {
    expect(PROJECTS.map((p) => p.letter).join('')).toBe('JEOBI');
  });
});
