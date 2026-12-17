import { chromium } from 'playwright';
import path from 'path';

const BASE = 'http://localhost:5050';
const ROOT = '/home/hatch/workspace/goals/goal-10/hidden_files/capstone-build';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on('pageerror', (e) => console.log('pageerror:', e.message));

// Log in (user already registered on the running server), then log out
// and capture the logged-out landing state.
await page.goto(BASE + '/#/login', { waitUntil: 'networkidle' });
await page.fill('#email', 'alex.morgan@example.com');
await page.fill('#password', 'health123');
await page.click('.auth-card button[type=submit]');
await page.waitForSelector('.nav-user');
await page.click('.navbar button:has-text("Logout")');
await page.waitForSelector('.navbar a:has-text("Sign Up")');
await page.goto(BASE + '/#/', { waitUntil: 'networkidle' });
await page.waitForTimeout(400);
await page.screenshot({ path: path.join(ROOT, 'med_appt', 'screenshots', 'logout.png') });
console.log('shot logout.png');

// Regenerate patient report PDF + view from the updated HTML.
await page.setViewportSize({ width: 1240, height: 1400 });
await page.goto('file://' + path.join(ROOT, 'work', 'patient-report.html'), { waitUntil: 'networkidle' });
await page.screenshot({
  path: path.join(ROOT, 'med_appt', 'screenshots', 'patient_report.png'),
  fullPage: true,
});
console.log('shot patient_report.png');
await page.pdf({
  path: path.join(ROOT, 'submission', 'patient_report.pdf'),
  format: 'A4',
  printBackground: true,
});
console.log('pdf regenerated');

await browser.close();
console.log('FIXUP DONE');
