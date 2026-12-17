import { chromium } from 'playwright';
import path from 'path';

const ROOT = '/home/hatch/workspace/goals/goal-10/hidden_files/capstone-build';
const T = 90000;
const proxy = { server: 'http://127.0.0.1:18080' };
const browser = await chromium.launch({ proxy });
const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 1600 } });
const page = await context.newPage();

await page.goto('https://github.com/johngai19/med_appt/blob/main/README.md', { waitUntil: 'commit', timeout: T });
await page.waitForSelector('.markdown-body h1', { timeout: T });
await page.waitForTimeout(800);

// Scroll so the H1 sits comfortably below GitHub's sticky headers.
await page.evaluate(() => {
  const h1 = document.querySelector('.markdown-body h1');
  const y = h1.getBoundingClientRect().top + window.scrollY - 140;
  window.scrollTo(0, y);
});
await page.waitForTimeout(500);

const r = await page.evaluate(() => {
  const hs = [...document.querySelectorAll('.markdown-body h1, .markdown-body h2')];
  const s = hs[0];
  const e = hs.find((h) => h.textContent.trim().startsWith('Description'));
  if (!s || !e) return null;
  const sr = s.getBoundingClientRect();
  const er = e.getBoundingClientRect();
  const art = document.querySelector('.markdown-body').getBoundingClientRect();
  return {
    x: Math.max(0, art.x - 10),
    y: Math.max(0, sr.y - 12),
    width: art.width + 20,
    height: (er.y - 10) - Math.max(0, sr.y - 12),
  };
});
if (!r) throw new Error('headings not found');
console.log('clip', JSON.stringify(r));
await page.screenshot({
  path: path.join(ROOT, 'med_appt', 'screenshots', 'title.png'),
  clip: r,
});
console.log('shot title.png');
await browser.close();
