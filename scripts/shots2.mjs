import { chromium } from 'playwright';
import path from 'path';

const out = '/home/hatch/workspace/goals/goal-10/hidden_files/capstone-build/push/screenshots';
const REPO = 'https://github.com/johngai19/grihf-frontend_capstone_starter_code';
const PAGES = 'https://johngai19.github.io/grihf-frontend_capstone_starter_code/';

const proxy = { server: 'http://127.0.0.1:18080' };
const browser = await chromium.launch({ proxy });
const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
const shot = (name) => path.join(out, name);
const T = 90000;

async function slowScroll() {
  await page.evaluate(async () => {
    const step = Math.floor(window.innerHeight * 0.8);
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 250));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(600);
}

// 1. github-repo.png — repo home, full page
await page.goto(REPO, { waitUntil: 'commit', timeout: T });
await page.waitForSelector('a[href="/johngai19/grihf-frontend_capstone_starter_code"]', { timeout: T });
await page.waitForTimeout(2500);
await slowScroll();
await page.screenshot({ path: shot('github-repo.png'), fullPage: true });
console.log('shot github-repo.png');

// 2. README blob page
await page.setViewportSize({ width: 1440, height: 1600 });
await page.goto(REPO + '/blob/main/README.md', { waitUntil: 'commit', timeout: T });
await page.waitForSelector('.markdown-body h1', { timeout: T });
await page.waitForTimeout(800);
await page.screenshot({ path: shot('readme.md_file.png') });
console.log('shot readme.md_file.png');

// Section clips on the README page
async function clipBetween(startSel, endSel, name) {
  await page.locator(startSel).first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  const r = await page.evaluate(([sSel, eSel]) => {
    const s = document.querySelector(sSel).getBoundingClientRect();
    const e = document.querySelector(eSel).getBoundingClientRect();
    const art = document.querySelector('.markdown-body').getBoundingClientRect();
    return { x: art.x - 10, y: s.y - 12, width: art.width + 20, height: (e.y - 10) - (s.y - 12) };
  }, [startSel, endSel]);
  await page.screenshot({ path: shot(name), clip: r });
  console.log('shot', name, JSON.stringify(r));
}
const H = '.markdown-body h2';
await clipBetween('.markdown-body h1', `${H}:nth-of-type(2)`, 'title.png');
await clipBetween(`${H}:nth-of-type(2)`, `${H}:nth-of-type(3)`, 'description.png');
await clipBetween(`${H}:nth-of-type(3)`, `${H}:nth-of-type(4)`, 'keywords.png');

// 3. code-changes.png — commits page
await page.setViewportSize({ width: 1440, height: 900 });
await page.goto(REPO + '/commits/main', { waitUntil: 'commit', timeout: T });
await page.getByText('Build StayHealthy medical appointment booking app for capstone').first().waitFor({ timeout: T });
await page.waitForTimeout(800);
await page.screenshot({ path: shot('code-changes.png') });
console.log('shot code-changes.png');

// 4. deployment-url.png — live Pages site
await page.goto(PAGES, { waitUntil: 'commit', timeout: T });
await page.waitForSelector('.search-bar input', { timeout: T });
await page.waitForTimeout(600);
await page.screenshot({ path: shot('deployment-url.png') });
console.log('shot deployment-url.png');

await browser.close();
console.log('ALL DONE');
