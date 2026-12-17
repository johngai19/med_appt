import { chromium } from 'playwright';

const proxy = { server: 'http://127.0.0.1:18080' };
const browser = await chromium.launch({ proxy });
const context = await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1280, height: 800 } });
const page = await context.newPage();

for (const url of ['https://example.com/', 'https://github.com/']) {
  try {
    const t0 = Date.now();
    const resp = await page.goto(url, { waitUntil: 'commit', timeout: 60000 });
    console.log(url, 'commit status:', resp && resp.status(), 'in', Date.now() - t0, 'ms');
    await page.waitForLoadState('domcontentloaded', { timeout: 30000 }).catch(() => console.log(url, 'DCL timeout'));
    console.log(url, 'title:', await page.title());
  } catch (e) {
    console.log(url, 'ERROR:', e.message.split('\n')[0]);
  }
}
await browser.close();
console.log('PROBE DONE');
