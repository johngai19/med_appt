import { chromium } from 'playwright';
import path from 'path';

const out = '/home/hatch/workspace/goals/goal-10/hidden_files/capstone-build/push/screenshots';
const REPO = 'https://github.com/johngai19/grihf-frontend_capstone_starter_code';
const PAGES = 'https://johngai19.github.io/grihf-frontend_capstone_starter_code/';

const proxy = { server: 'http://127.0.0.1:18080' };
const browser = await chromium.launch({ proxy });
const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 1600 } });
const page = await context.newPage();
const shot = (name) => path.join(out, name);
const T = 90000;

// README blob page — section clips found by heading text
await page.goto(REPO + '/blob/main/README.md', { waitUntil: 'commit', timeout: T });
await page.waitForSelector('.markdown-body h1', { timeout: T });
await page.waitForTimeout(800);

async function clipBetween(startText, endText, name, startIsH1 = false) {
  // scroll the start heading into view first
  await page.evaluate(([t, isH1]) => {
    const hs = [...document.querySelectorAll(isH1 ? '.markdown-body h1' : '.markdown-body h1, .markdown-body h2')];
    const el = isH1 ? hs[0] : hs.find((h) => h.textContent.trim().startsWith(t));
    if (el) el.scrollIntoView({ block: 'start' });
  }, [startText, startIsH1]);
  await page.waitForTimeout(500);
  const r = await page.evaluate(([sText, eText, isH1]) => {
    const hs = [...document.querySelectorAll('.markdown-body h1, .markdown-body h2')];
    const s = isH1 ? hs[0] : hs.find((h) => h.textContent.trim().startsWith(sText));
    const e = hs.find((h) => h.textContent.trim().startsWith(eText));
    if (!s || !e) return null;
    const sr = s.getBoundingClientRect();
    const er = e.getBoundingClientRect();
    const art = document.querySelector('.markdown-body').getBoundingClientRect();
    return { x: art.x - 10, y: sr.y - 12, width: art.width + 20, height: (er.y - 10) - (sr.y - 12) };
  }, [startText, endText, startIsH1]);
  if (!r) throw new Error('heading not found for ' + name);
  await page.screenshot({ path: shot(name), clip: r });
  console.log('shot', name, JSON.stringify(r));
}

await clipBetween('', 'Description', 'title.png', true);
await clipBetween('Description', 'Keywords', 'description.png');
await clipBetween('Keywords', 'Features', 'keywords.png');

// code-changes.png — commits page
await page.setViewportSize({ width: 1440, height: 900 });
await page.goto(REPO + '/commits/main', { waitUntil: 'commit', timeout: T });
await page.getByText('Build StayHealthy medical appointment booking app for capstone').first().waitFor({ timeout: T });
await page.waitForTimeout(800);
await page.screenshot({ path: shot('code-changes.png') });
console.log('shot code-changes.png');

// deployment-url.png — live Pages site
await page.goto(PAGES, { waitUntil: 'commit', timeout: T });
await page.waitForSelector('.search-bar input', { timeout: T });
await page.waitForTimeout(600);
await page.screenshot({ path: shot('deployment-url.png') });
console.log('shot deployment-url.png');

await browser.close();
console.log('ALL DONE');
