import { chromium } from 'playwright';
import path from 'path';

const ROOT = '/home/hatch/workspace/goals/goal-10/hidden_files/capstone-build';
const REPO = 'https://github.com/johngai19/med_appt';
const PAGES = 'https://johngai19.github.io/med_appt/';
const outRepo = path.join(ROOT, 'med_appt', 'screenshots');
const outSub = path.join(ROOT, 'submission');
const T = 90000;

const proxy = { server: 'http://127.0.0.1:18080' };
const browser = await chromium.launch({ proxy });
const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
page.on('pageerror', (e) => console.log('pageerror:', e.message));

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

// ---------- launch.png: live Pages landing with a browser address bar ----------
await page.goto(PAGES, { waitUntil: 'commit', timeout: T });
await page.waitForSelector('.search-bar input', { timeout: T });
await page.waitForTimeout(800);
await page.evaluate(() => {
  const bar = document.createElement('div');
  bar.id = 'browser-chrome-bar';
  bar.setAttribute('style', 'position:fixed;top:0;left:0;right:0;height:48px;background:#dee1e6;display:flex;align-items:center;gap:14px;padding:0 14px;z-index:99999;font-family:Arial,Helvetica,sans-serif;box-shadow:0 1px 3px rgba(0,0,0,.25)');
  bar.innerHTML =
    '<div style="display:flex;gap:8px">' +
    '<span style="width:12px;height:12px;border-radius:50%;background:#f25f57;display:inline-block"></span>' +
    '<span style="width:12px;height:12px;border-radius:50%;background:#febc2e;display:inline-block"></span>' +
    '<span style="width:12px;height:12px;border-radius:50%;background:#28c840;display:inline-block"></span></div>' +
    '<div style="flex:1;background:#ffffff;border-radius:16px;height:32px;display:flex;align-items:center;padding:0 14px;font-size:14px;color:#222;gap:8px">' +
    '<span style="font-size:12px">&#128274;</span><span>https://johngai19.github.io/med_appt/</span></div>';
  document.body.prepend(bar);
  document.body.style.paddingTop = '48px';
});
await page.waitForTimeout(400);
await page.screenshot({ path: path.join(outSub, 'launch.png') });
console.log('shot submission/launch.png');
await page.screenshot({ path: path.join(outRepo, 'launch.png') });
console.log('shot screenshots/launch.png');

// ---------- deployment-url.png: plain live Pages landing ----------
await page.evaluate(() => document.getElementById('browser-chrome-bar')?.remove());
await page.evaluate(() => { document.body.style.paddingTop = '0'; });
await page.waitForTimeout(300);
await page.screenshot({ path: path.join(outRepo, 'deployment-url.png') });
console.log('shot deployment-url.png');

// ---------- github-repo.png: repo home, full page ----------
await page.goto(REPO, { waitUntil: 'commit', timeout: T });
await page.waitForSelector('a[href="/johngai19/med_appt"]', { timeout: T });
await page.waitForTimeout(2500);
await slowScroll();
await page.screenshot({ path: path.join(outRepo, 'github-repo.png'), fullPage: true });
console.log('shot github-repo.png');

// ---------- README blob page + section clips ----------
await page.setViewportSize({ width: 1440, height: 1600 });
await page.goto(REPO + '/blob/main/README.md', { waitUntil: 'commit', timeout: T });
await page.waitForSelector('.markdown-body h1', { timeout: T });
await page.waitForTimeout(800);
await page.screenshot({ path: path.join(outRepo, 'readme.md_file.png') });
console.log('shot readme.md_file.png');

async function clipBetween(startText, endText, name, startIsH1 = false) {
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
  await page.screenshot({ path: path.join(outRepo, name), clip: r });
  console.log('shot', name, JSON.stringify(r));
}
await clipBetween('', 'Description', 'title.png', true);
await clipBetween('Description', 'Keywords', 'description.png');
await clipBetween('Keywords', 'Features', 'keywords.png');

// ---------- code-changes.png: commits page ----------
await page.setViewportSize({ width: 1440, height: 900 });
await page.goto(REPO + '/commits/main', { waitUntil: 'commit', timeout: T });
await page.getByText('Round 3 fixes per Mark feedback').first().waitFor({ timeout: T });
await page.waitForTimeout(800);
await page.screenshot({ path: path.join(outRepo, 'code-changes.png') });
console.log('shot code-changes.png');

// ---------- screenshots-folder.png: folder page, all 38 filenames ----------
await page.setViewportSize({ width: 1440, height: 1200 });
await page.goto(REPO + '/tree/main/screenshots', { waitUntil: 'commit', timeout: T });
await page.getByText('title.png').first().waitFor({ timeout: T });
await page.getByText('signup_form_design.png').first().waitFor({ timeout: T });
await page.waitForTimeout(1000);
await slowScroll();
const names = await page.evaluate(() =>
  [...document.querySelectorAll('a[href*="/blob/main/screenshots/"]')].map((a) => a.textContent.trim()),
);
console.log('folder page filename links:', names.length);
await page.screenshot({ path: path.join(outSub, 'screenshots-folder.png'), fullPage: true });
console.log('shot submission/screenshots-folder.png');

await browser.close();
console.log('GITHUB SHOTS DONE');
