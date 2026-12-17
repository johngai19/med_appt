import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import hljs from 'highlight.js';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(repo, 'screenshots');
fs.mkdirSync(out, { recursive: true });
const BASE = 'http://localhost:4173';
const designDir = path.resolve(repo, '..', 'design');

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const shot = async (name) => {
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(out, name) });
  console.log('shot', name);
};

// 1. Landing page
await page.goto(BASE + '/#/', { waitUntil: 'networkidle' });
await shot('landing-page.png');

// 2. Homepage search with results
await page.fill('.search-bar input', 'Dentist');
await page.click('.search-bar button[type=submit]');
await page.waitForSelector('.search-results .doctor-card');
await shot('homepage-search.png');

// 3. Login page (still logged out)
await page.goto(BASE + '/#/login', { waitUntil: 'networkidle' });
await shot('login-page.png');

// Sign up a demo patient through the real UI
await page.goto(BASE + '/#/signup', { waitUntil: 'networkidle' });
await page.fill('#name', 'Alex Morgan');
await page.fill('#email', 'alex.morgan@example.com');
await page.fill('#phone', '5551234567');
await page.fill('#password', 'health123');
await page.click('.auth-card button[type=submit]');
await page.waitForSelector('.nav-user');

// 4. Find doctor search page
await page.goto(BASE + '/#/find-doctor', { waitUntil: 'networkidle' });
await page.fill('.find-controls input', 'Dentist');
await page.waitForTimeout(400);
await shot('find-doctor-search-page.png');

// 5. Appointment form (book first doctor in the filtered list)
await page.click('.doctor-grid .doctor-card:first-child button');
await page.waitForSelector('.booking-form');
await page.fill('#date', '2026-12-24');
await page.click('.slot-btn:nth-child(2)');
await shot('appointment-form-page.png');

// 6. Submit booking -> notifications page
await page.click('.booking-form button[type=submit]');
await page.waitForSelector('.notification-card');
await shot('notification-page.png');

// 7. Review form (filled, ready to submit)
await page.goto(BASE + '/#/reviews', { waitUntil: 'networkidle' });
await page.selectOption('#doctor', { index: 1 });
await page.click('.star-row .star:nth-child(5)');
await page.fill('#comments', 'Dr. Jiao Yang was thorough and kind. The booking process was smooth and my appointment started right on time.');
await shot('review-form-page.png');
await page.click('.review-form button[type=submit]');
await page.waitForSelector('.form-success');

// 8. Profile card page
await page.goto(BASE + '/#/profile', { waitUntil: 'networkidle' });
await shot('profile-card-page.png');

// 9-10. Code screenshots (VS Code-style rendering with highlight.js)
function codeShotHtml(filePath, fileName) {
  const code = fs.readFileSync(filePath, 'utf8');
  const highlighted = hljs.highlight(code, { language: 'javascript' }).value;
  const lines = highlighted.split('\n').length;
  const numbers = Array.from({ length: lines }, (_, i) => i + 1).join('\n');
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    * { margin:0; box-sizing:border-box; }
    body { background:#1e1e1e; font-family:'Consolas','Menlo',monospace; }
    .titlebar { background:#3c3c3c; color:#cccccc; padding:9px 14px; font-size:13px; font-family:'Segoe UI',Arial,sans-serif; }
    .tabs { background:#252526; display:flex; }
    .tab { background:#1e1e1e; color:#ffffff; padding:9px 18px; font-size:13px; font-family:'Segoe UI',Arial,sans-serif; border-top:2px solid #0b5cad; }
    .tab .dot { color:#e8a100; }
    .editor { display:flex; padding:14px 0 30px; }
    .gutter { color:#858585; text-align:right; padding:0 16px 0 20px; font-size:13px; line-height:1.55; white-space:pre; user-select:none; }
    pre { font-size:13px; line-height:1.55; }
    code { font-family:'Consolas','Menlo',monospace; color:#d4d4d4; }
    .hljs-keyword,.hljs-selector-tag,.hljs-built_in { color:#569cd6; }
    .hljs-string { color:#ce9178; }
    .hljs-number { color:#b5cea8; }
    .hljs-comment { color:#6a9955; font-style:italic; }
    .hljs-function,.hljs-title { color:#dcdcaa; }
    .hljs-attr,.hljs-attribute,.hljs-variable,.hljs-template-variable { color:#9cdcfe; }
    .hljs-name,.hljs-tag { color:#4ec9b0; }
    .hljs-params { color:#d4d4d4; }
    .hljs-literal { color:#569cd6; }
  </style></head><body>
    <div class="titlebar">${fileName} — medical_app — Visual Studio Code</div>
    <div class="tabs"><div class="tab"><span class="dot">●</span> ${fileName}</div></div>
    <div class="editor"><div class="gutter">${numbers}</div><pre><code>${highlighted}</code></pre></div>
  </body></html>`;
}

for (const [src, fileName, outName] of [
  ['src/Components/Landing_Page/LandingPage.js', 'LandingPage.js', 'landing-page-code.png'],
  ['src/Components/Login/Login.js', 'Login.js', 'login-page-code.png'],
]) {
  const html = codeShotHtml(path.join(repo, src), fileName);
  const tmp = path.join(repo, 'scripts', `_code_${fileName}.html`);
  fs.writeFileSync(tmp, html);
  await page.goto('file://' + tmp, { waitUntil: 'load' });
  await page.setViewportSize({ width: 1280, height: 1000 });
  await page.screenshot({ path: path.join(out, outName), fullPage: true });
  console.log('shot', outName);
  fs.unlinkSync(tmp);
}

// 11. Homepage design mockup
await page.setViewportSize({ width: 1320, height: 1050 });
await page.goto('file://' + path.join(designDir, 'homepage-design.html'), { waitUntil: 'load' });
await page.waitForTimeout(300);
await page.screenshot({ path: path.join(out, 'homepage.png'), fullPage: true });
console.log('shot homepage.png');

// 12. Design overview (figma-style board)
await page.setViewportSize({ width: 1560, height: 1250 });
await page.goto('file://' + path.join(designDir, 'figma-design.html'), { waitUntil: 'load' });
await page.waitForTimeout(300);
await page.screenshot({ path: path.join(out, 'figma-design.png'), fullPage: true });
console.log('shot figma-design.png');

await browser.close();
console.log('ALL DONE');
