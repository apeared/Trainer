#!/usr/bin/env node
/**
 * Screenshots of the running coach panel (dark, brand theme) for the Instagram reel.
 *   node tools/reel-shots.mjs http://localhost:5173 <outDir>
 * Signs in as the demo coach (seed_demo data — synthetic athletes, no real people).
 */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const base = process.argv[2] || 'http://localhost:5173';
const out = process.argv[3] || 'reel-shots';
mkdirSync(out, { recursive: true });

const PAGES = [
  ['dashboard', '/coach'],
  ['athletes', '/coach/athletes'],
  ['athlete', '/coach/athlete?id=3'],
  ['programs', '/coach/programs'],
  ['builder', '/coach/builder'],
  ['history', '/coach/history'],
  ['chat', '/coach/chat'],
  ['analytics', '/coach/analytics'],
  ['strength', '/coach/analytics/strength'],
  ['body', '/coach/analytics/body'],
  ['records', '/coach/analytics/records'],
];

const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1194/chrome-linux/chrome' });

async function run(kind, viewport, scale) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: scale, colorScheme: 'dark', locale: 'fa-IR', isMobile: kind === 'mobile', hasTouch: kind === 'mobile' });
  const page = await ctx.newPage();
  await page.goto(base + '/coach/login', { waitUntil: 'networkidle' });
  await page.evaluate(() => localStorage.setItem('theme', 'dark'));
  await page.reload({ waitUntil: 'networkidle' });
  await page.locator('input[type=email], input[autocomplete=username], input').first().fill('ali@alifitness.app');
  await page.locator('input[type=password]').first().fill('baseline-demo');
  await page.locator('button[type=submit]').first().click();
  await page.waitForURL((u) => !u.pathname.endsWith('/login'), { timeout: 20000 });
  await page.evaluate(() => {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('bl:')) console.log(k);
    }
  });
  // mark the onboarding guide as seen for whatever user id is signed in
  await page.evaluate(() => {
    const raw = localStorage.getItem('bl:auth') || sessionStorage.getItem('bl:auth');
    try {
      const id = JSON.parse(raw).user.id;
      localStorage.setItem('indow-guide-seen:' + id, '1');
    } catch {}
  });
  for (const [name, path] of PAGES) {
    await page.goto(base + path, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${out}/${kind}-${name}.png`, fullPage: kind === 'mobile' });
    console.log('shot', kind, name, page.url());
  }
  await ctx.close();
}

await run('desktop', { width: 1440, height: 960 }, 1.5);
await run('mobile', { width: 412, height: 860 }, 2.62);
await browser.close();
