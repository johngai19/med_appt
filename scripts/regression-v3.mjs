import { chromium } from 'playwright';

const BASE = 'http://localhost:5050';
const results = [];
const check = (name, ok) => { results.push([name, ok]); console.log(ok ? 'PASS' : 'FAIL', '-', name); };

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on('pageerror', (e) => console.log('pageerror:', e.message));

// 1. Landing page loads
await page.goto(BASE + '/#/', { waitUntil: 'networkidle' });
check('landing loads', await page.locator('.search-bar input').count() === 1);

// 2. Landing search returns doctors
await page.fill('.search-bar input', 'Dentist');
await page.click('.search-bar button[type=submit]');
await page.waitForSelector('.search-results .doctor-card');
check('landing search shows doctors', true);

// 3. Sign up through the real API
await page.goto(BASE + '/#/signup', { waitUntil: 'networkidle' });
await page.fill('#name', 'Alex Morgan');
await page.fill('#email', 'alex.morgan@example.com');
await page.fill('#phone', '5551234567');
await page.fill('#password', 'health123');
await page.selectOption('#role', 'Patient');
await page.click('.auth-card button[type=submit]');
await page.waitForSelector('.nav-user');
const token1 = await page.evaluate(() => localStorage.getItem('authToken'));
check('signup via API (server-issued token)', /^[0-9a-f]{48}$/.test(token1 || ''));

// 4. Find a doctor
await page.goto(BASE + '/#/find-doctor', { waitUntil: 'networkidle' });
await page.fill('.find-controls input', 'Dentist');
await page.waitForTimeout(500);
check('find doctor lists matches', await page.locator('.doctor-grid .doctor-card').count() >= 1);

// 5a. FindDoctorSearch nav link -> appointment booking flow
await page.click('.find-nav-links a:has-text("Book an Appointment")');
await page.waitForSelector('.booking-form');
check('find-doctor "Book an Appointment" link reaches booking form', page.url().includes('/appointment'));

// 5b. FindDoctorSearch nav link -> review flow
await page.goto(BASE + '/#/find-doctor', { waitUntil: 'networkidle' });
await page.click('.find-nav-links a:has-text("Give a Review")');
await page.waitForSelector('.review-form');
check('find-doctor "Give a Review" link reaches review form', page.url().includes('/reviews'));

// 6. Book appointment -> notification
await page.goto(BASE + '/#/find-doctor', { waitUntil: 'networkidle' });
await page.fill('.find-controls input', 'Dentist');
await page.waitForTimeout(400);
await page.click('.doctor-grid .doctor-card:first-child button:has-text("Book Appointment")');
await page.waitForSelector('.booking-form');
await page.fill('#date', '2026-12-24');
await page.click('.slot-btn:nth-child(2)');
await page.click('.booking-form button[type=submit]');
await page.waitForSelector('.notification-card');
const notifText = await page.locator('.notification-list').innerText();
check('booking creates notification (Confirmed)', notifText.includes('Appointment Confirmed!') && notifText.includes('Status: Confirmed'));

// 7. DoctorCard cancel appointment updates state
await page.goto(BASE + '/#/find-doctor', { waitUntil: 'networkidle' });
await page.fill('.find-controls input', 'Dentist');
await page.waitForTimeout(400);
const card = page.locator('.doctor-grid .doctor-card', { hasText: 'Dr. Jiao Yang' }).first();
await card.locator('button:has-text("Cancel Appointment")').click();
await page.waitForTimeout(400);
const apptState = await page.evaluate(() => JSON.parse(localStorage.getItem('appointments') || '[]'));
const cancelled = apptState.find((a) => a.doctor === 'Dr. Jiao Yang' && a.slot === '10:00 AM');
check('DoctorCard cancel sets appointment state to Cancelled', !!cancelled && cancelled.status === 'Cancelled');
check('DoctorCard shows Appointment Cancelled after cancel', (await card.innerText()).includes('Appointment Cancelled'));
await page.goto(BASE + '/#/notifications', { waitUntil: 'networkidle' });
check('notifications reflect Cancelled status', (await page.locator('body').innerText()).includes('Status: Cancelled'));

// 8. Instant consultation: only Name + Phone Number fields
await page.goto(BASE + '/#/instant-consultation', { waitUntil: 'networkidle' });
const icLabels = await page.locator('.booking-form label').allInnerTexts();
const icFieldIds = await page.locator('.booking-form input, .booking-form select, .booking-form textarea').evaluateAll((els) => els.map((e) => e.id));
check(
  'IC form has only Name + Phone Number fields',
  icLabels.length === 2 && icLabels[0].trim() === 'Name' && icLabels[1].trim() === 'Phone Number'
    && icFieldIds.length === 2 && icFieldIds.includes('ic-name') && icFieldIds.includes('ic-phone'),
);
await page.fill('#ic-name', 'Alex Morgan');
await page.fill('#ic-phone', '5551234567');
await page.click('.booking-form button[type=submit]');
await page.waitForSelector('.notification-card');
check('instant consultation lands on notifications', (await page.locator('body').innerText()).includes('Instant Consultation'));

// 9. Reviews: Name field, Popup "Review Given", Give Review button disabled
await page.goto(BASE + '/#/reviews', { waitUntil: 'networkidle' });
await page.fill('#reviewer-name', 'Alex Morgan');
await page.selectOption('#doctor', { index: 1 });
await page.click('.star-row .star:nth-child(5)');
await page.fill('#comments', 'Dr. Jiao Yang was thorough and kind. The booking process was smooth.');
await page.click('.review-form button[type=submit]');
await page.waitForSelector('.popup-box');
check('review submit shows Popup with "Review Given"', (await page.locator('.popup-box').innerText()).includes('Review Given'));
await page.click('.popup-box button:has-text("Close")');
await page.waitForTimeout(300);
const giveBtnDisabled = await page.locator('.review-form button[type=submit]').isDisabled();
const giveBtnText = await page.locator('.review-form button[type=submit]').innerText();
check('Give Review button disabled after submit', giveBtnDisabled && giveBtnText.trim() === 'Give Review');
check('review list shows reviewer name', (await page.locator('.review-list').innerText()).includes('Review by Alex Morgan'));

// 10. Profile
await page.goto(BASE + '/#/profile', { waitUntil: 'networkidle' });
check('profile shows patient', (await page.locator('body').innerText()).includes('Alex Morgan'));

// 11. App-level Notification renders outside Navbar (banner sibling in App)
const bannerInApp = await page.evaluate(() => {
  const banner = document.querySelector('.notification-banner');
  const nav = document.querySelector('.navbar');
  return !!banner && !!nav && !nav.contains(banner);
});
check('Notification banner rendered in App, outside Navbar', bannerInApp);

// 12. Logout then login through the real API
await page.click('.navbar button:has-text("Logout")');
await page.waitForTimeout(400);
await page.goto(BASE + '/#/login', { waitUntil: 'networkidle' });
await page.fill('#email', 'alex.morgan@example.com');
await page.fill('#password', 'health123');
await page.click('.auth-card button[type=submit]');
await page.waitForSelector('.nav-user');
const token2 = await page.evaluate(() => localStorage.getItem('authToken'));
check('login via API (server-issued token)', /^[0-9a-f]{48}$/.test(token2 || ''));

await browser.close();
const failed = results.filter(([, ok]) => !ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
