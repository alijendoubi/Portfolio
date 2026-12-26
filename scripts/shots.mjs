// Pictures of the stops of the 3D story. With --fps it also measures the frame rate (then run one device at a time).
// Usage: node scripts/shots.mjs <folder> <desktop|phone> [stops, e.g. 0,2,7] [--fps]   (needs `npm start -- -p 3101` running)
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const [out, device = 'desktop', picked] = process.argv.slice(2).filter((a) => a !== '--fps');
const measure = process.argv.includes('--fps');
mkdirSync(out, { recursive: true });
const DEVICES = {
  desktop: { viewport: { width: 1440, height: 900 } },
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
};
const STOPS = ['name', 'machine', 'J', 'E', 'O', 'B', 'I', 'finale'];
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const page = await (await browser.newContext(DEVICES[device])).newPage();
page.on('pageerror', (e) => console.log(`${device} ERROR ${e.message}`));
await page.addInitScript(() => localStorage.setItem('view', 'full'));
await page.goto((process.env.BASE_URL ?? 'http://localhost:3101') + (process.env.LANG_PATH ?? ''));
if (device === 'phone') {
  await page.waitForSelector('.only-full.main:visible');
  await page.keyboard.press('Shift');
}
await page.waitForSelector('.letters[data-placed=true]', { timeout: 20000 });
for (const i of picked?.split(',').map(Number) ?? STOPS.keys()) {
  if (i === 7) await page.locator('#finale').scrollIntoViewIfNeeded();
  else await page.evaluate((n) => scrollTo({ top: n * document.querySelector('.stage').offsetHeight, behavior: 'smooth' }), i);
  await page.waitForTimeout(i === 1 ? 5000 : 3500);
  if (measure) {
    const fps = await page.evaluate(() => new Promise((done) => {
      let n = 0;
      const t0 = performance.now();
      const tick = (t) => (n++, t - t0 < 1000 ? requestAnimationFrame(tick) : done(Math.round((n * 1000) / (t - t0))));
      requestAnimationFrame(tick);
    }));
    console.log(`${device} ${STOPS[i]}: ${fps} fps`);
  }
  await page.screenshot({ path: `${out}/${device}-${i}-${STOPS[i]}.png` });
}
await browser.close();
