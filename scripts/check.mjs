// Opens every page in a real browser: console errors, broken images, sideways overflow, axe, and the main interactions.
// Usage: node scripts/check.mjs [folder for screenshots]   (needs `npm start -- -p 3101` running)
import AxeBuilder from '@axe-core/playwright';
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const base = process.env.BASE_URL ?? 'http://localhost:3101';
const out = process.argv[2];
if (out) mkdirSync(out, { recursive: true });
const SIZES = [[320, 640], [390, 844], [768, 1024], [1440, 900], [1920, 1080]];
const problems = [];
const problem = (where, what) => { problems.push(where); console.log(`PROBLEM ${where}: ${what}`); };

const xml = await (await fetch(`${base}/sitemap.xml`)).text();
const paths = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
const homes = ['/', '/it', '/fr'];
for (const home of homes) if (!paths.includes(home)) throw new Error(`Missing sitemap entry: ${home}`);
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });

async function open(path, [width, height], options = {}, view) {
  const context = await browser.newContext({ viewport: { width, height }, ...options });
  if (view) await context.addInitScript((v) => localStorage.setItem('view', v), view);
  const page = await context.newPage();
  const where = `${path} ${width}${view ? ` ${view}` : ''}`;
  page.on('response', r => { if (r.status() >= 400) problem(where, `${r.status()} ${r.url()}`); });
  // THREE.Clock is deprecated in three 0.188, and @react-three/fiber 9.8 still calls it.
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver|THREE.Clock/.test(m.text()) && problem(where, m.text().slice(0, 200)));
  page.on('pageerror', (e) => problem(where, e.message));
  const response = await page.goto(base + path, { waitUntil: 'load' });
  if (!response.ok()) problem(where, `HTTP ${response.status()}`);
  const lang = path.match(/^\/(it|fr)(?:\/|$)/)?.[1] ?? 'en';
  if (await page.locator('html').getAttribute('lang') !== lang) problem(where, 'wrong language');
  return { page, where, done: () => context.close() };
}

async function look(path, size, view) {
  const { page, where, done } = await open(path, size, {}, view);
  // Scroll through the page once, so every lazy image loads.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += innerHeight) {
      scrollTo({ top: y, behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 60));
    }
  });
  await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 15000 }).catch(() => problem(where, 'images still loading'));
  const found = await page.evaluate(() => ({
    wide: document.documentElement.scrollWidth - innerWidth,
    broken: [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src),
    h1: document.querySelectorAll('h1').length,
  }));
  if (found.wide > 0) problem(where, `${found.wide}px wider than the screen`);
  if (found.broken.length) problem(where, `broken images ${found.broken}`);
  if (found.h1 !== 1) problem(where, `${found.h1} main headings`);
  const { violations } = await new AxeBuilder({ page }).analyze();
  for (const v of violations) problem(where, `axe ${v.impact} ${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target).join(' | ')}`);
  if (out) {
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(view === 'full' ? 1500 : 200);
    const name = `${path.replace(/\//g, '_')}-${size[0]}${view ?? ''}`;
    await page.screenshot({ path: `${out}/${name}.png`, fullPage: view !== 'full' });
  }
  await done();
}

const jobs = paths.flatMap((path) => SIZES.map((size) => () => look(path, size, homes.includes(path) ? 'simple' : undefined)));
jobs.push(
  ...homes.flatMap(home => SIZES.map(size => () => look(home, size, 'full'))),
  ...SIZES.map(size => async () => story(size).catch(e => problem('story ' + size[0], e.message.slice(0, 1200)))),
  simpleSwitch, reduced, noWebgl, noScript, lost, links, languages, keyboardTour, compact, contextLoss,
);

async function compact() {
  const { page, where, done } = await open('/fr', [1280, 600], {}, 'full');
  try {
    await page.waitForSelector('.letters[data-placed=true]');
    await page.evaluate(() => scrollTo(0, innerHeight * 3));
    const channel = page.locator('.part-3[data-on=true] fieldset').first().locator('label').nth(2);
    await channel.click();
    const radio = channel.locator('input');
    if (!await radio.isChecked()) problem(where, 'could not select channel three');
    await page.waitForTimeout(1400);
    if (!await radio.isChecked()) problem(where, 'autoplay changed the selected channel');
    for (const [width, height] of [[1280, 600], [912, 600], [760, 530], [844, 390]]) {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => scrollTo(0, innerHeight * 6));
      const link = page.locator('.part-6[data-on=true] .onward a');
      await link.click({ trial: true, timeout: 5000 });
      const top = await page.locator('.part-6 h2').boundingBox();
      const nav = await page.locator('.letters').boundingBox();
      if (top.y < nav.y + nav.height && top.y >= 0) problem(where, 'gate heading overlaps navigation at ' + width);
    }
  } finally { await done(); }
}

async function contextLoss() {
  const { page, where, done } = await open('/', [1280, 800], {}, 'full');
  try {
    await page.waitForSelector('.letters[data-placed=true]');
    await page.locator('canvas').dispatchEvent('webglcontextlost', { cancelable: true });
    await page.waitForSelector('html[data-view=simple] .name');
    if (await page.evaluate(() => localStorage.getItem('view')) !== 'full') problem(where, 'fallback overwrote preference');
  } finally { await done(); }
}

async function keyboardTour() {
  const { page, where, done } = await open('/', [390, 844], { isMobile: true, hasTouch: true }, 'full');
  try {
    await page.waitForSelector('.only-full.main:visible');
    await page.keyboard.press('Tab');
    await page.waitForSelector('.letters[data-placed=true]');
    for (const name of ['Sound', 'X-ray']) {
      const toggle = page.getByRole('switch', { name });
      if (await toggle.getAttribute('aria-checked') !== 'false') problem(where, name + ' started on');
      await toggle.press('Space');
      if (name === 'X-ray') await page.locator('.tools output').filter({ hasText: 'draw calls' }).waitFor();
      await toggle.press('Space');
    }
    for (const [i, key] of [...'JEOBI'].entries()) {
      await page.locator(`.letters a[data-key=${key}]`).press('Enter');
      await page.waitForSelector(`.part-${i + 2}:focus`);
      await page.waitForFunction(n => Math.abs(scrollY - n * document.querySelector('.stage').offsetHeight) < 2, i + 2);
    }
    await page.locator('.part-6 .onward a').press('Enter');
    await page.waitForURL(base + '/work/agentic-fintech');
    await page.locator('h1').waitFor();
    await page.goBack();
    await page.waitForSelector('.part-6[data-on=true] .onward a:focus');
  } finally {
    await done();
  }
}

async function languages() {
  const { page, done } = await open('/work/bedly', [1440, 900]);
  for (const lang of ['it', 'fr', 'en']) {
    await page.waitForLoadState('networkidle');
    await page.locator(`.languages a[lang="${lang}"]`).click();
    await page.waitForURL(base + (lang === 'en' ? '' : '/' + lang) + '/work/bedly');
    await page.waitForSelector(`html[lang="${lang}"] .languages a[lang="${lang}"][aria-current=true]`);
  }
  await done();
}

/** Lever, gate refusal and gate approval in the 3D view. */
async function story(size) {
  const touch = size[0] < 768;
  const { page, where, done } = await open('/', size, { hasTouch: touch, isMobile: touch }, 'full');
  const lever = page.getByRole('button', { name: 'Pull the lever' });
  if (touch) await lever.tap();
  else await lever.click();
  await page.waitForSelector('.letters[data-placed=false]');
  await page.waitForSelector('canvas');
  await page.waitForSelector('.part-1[data-on=true]');
  await page.waitForFunction(() => Math.abs(scrollY - document.querySelector('.stage').offsetHeight) < 2);
  // The scroll can settle while the panel is still sliding into place.
  await page.locator('.part-1').evaluate(el => Promise.all(el.getAnimations().map(anim => anim.finished)));
  const jam = page.getByRole('button', { name: 'Jam the machine' });
  if (touch) await jam.tap();
  else await jam.click();
  await page.waitForSelector('.jam[data-phase=jammed]');
  await page.waitForSelector('.jam[data-phase=cleared]');
  if (out) await page.screenshot({ path: `${out}/story-${size[0]}-1.png` });
  await page.getByRole('button', { name: 'Test the gate' }).click();
  await page.waitForSelector('.part-6[data-on=true]');
  await page.waitForTimeout(2500);
  if (out) await page.screenshot({ path: `${out}/story-${size[0]}-2.png` });
  const push = page.getByRole('button', { name: 'Push it through' });
  await push.click();
  await page.waitForSelector('.log li:has-text("Refused: the order is over €5,000.")', { timeout: 8000 }).catch(() => problem(where, 'a bad order was not refused'));
  await page.waitForTimeout(1500);
  await page.locator('.part-6 input[type=range]').fill('2000');
  await push.click();
  await page.waitForSelector('.log li:has-text("Allowed. €2,000")', { timeout: 8000 }).catch(() => problem(where, 'a good order was not allowed'));
  await done();
}

async function simpleSwitch() {
  const { page, where, done } = await open('/', [1440, 900]);
  const toggle = page.getByRole('switch', { name: 'Simple view' });
  await page.waitForSelector('.name[data-hidden=true]');
  await toggle.focus();
  await page.keyboard.press('Space');
  await page.waitForTimeout(300);
  if (await page.locator('canvas').count()) problem(where, 'simple view still draws 3D');
  await page.goto(`${base}/hire`);
  await page.getByRole('link', { name: 'Ali Jendoubi, home' }).click();
  await page.waitForURL(`${base}/`);
  if ((await toggle.getAttribute('aria-checked')) !== 'true') problem(where, 'simple view was forgotten');
  await page.getByRole('button', { name: 'Push it through' }).click();
  await page.waitForSelector('.log li:has-text("Refused")');
  await done();
}

async function reduced() {
  const { page, where, done } = await open('/', [1440, 900], { reducedMotion: 'reduce' });
  await page.waitForTimeout(1000);
  if (await page.locator('canvas').count()) problem(where, 'reduced motion still starts in 3D');
  await done();
}

async function noWebgl() {
  const context = await browser.newContext();
  await context.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...rest) { return /webgl/.test(kind) ? null : get.call(this, kind, ...rest); };
  });
  const page = await context.newPage();
  await page.goto(base);
  await page.waitForFunction(() => document.documentElement.dataset.view === 'simple', null, { timeout: 15000 }).catch(() => problem('/ no WebGL', 'did not switch to the simple view'));
  await context.close();
}

async function noScript() {
  const { page, where, done } = await open('/', [390, 844], { javaScriptEnabled: false });
  for (const text of ['Five letters, five projects', 'Bedly', 'Write to me']) if (!(await page.getByText(text).first().isVisible())) problem(where, `no script: "${text}" is hidden`);
  await done();
}

async function lost() {
  for (const path of ['/nope', '/work/nope', '/a/b/c']) {
    const r = await fetch(base + path);
    const own = (await r.text()).includes('This page fell off the wall');
    if (r.status !== 404 || !own) problem(path, `status ${r.status}, own 404 page: ${own}`);
  }
}

async function links() {
  const hrefs = new Set();
  for (const path of paths) for (const [, h] of (await (await fetch(base + path)).text()).matchAll(/<a [^>]*href="([^"]+)"/g)) hrefs.add(h);
  await Promise.all([...hrefs].map(async (h) => {
    if (h.startsWith('mailto:') || h.startsWith('#')) return;
    const r = await fetch(new URL(h, base)).catch((e) => ({ status: e.message }));
    // LinkedIn answers 999 to anything that is not a signed-in browser.
    if (r.status !== 200 && !(h.includes('linkedin.com') && r.status === 999)) problem(h, `link answers ${r.status}`);
  }));
  console.log(`${hrefs.size} different links checked`);
}

const total = jobs.length;
await Promise.all(Array.from({ length: 3 }, async () => {
  for (let job; (job = jobs.shift()); ) await job().catch((e) => problem(job.name || 'check', e.message.slice(0, 1200)));
}));
await browser.close();
console.log(`${total} checks on ${paths.length} pages, ${problems.length} problems`);
process.exit(problems.length ? 1 : 0);
