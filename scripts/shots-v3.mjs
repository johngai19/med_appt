import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';

const BASE = 'http://localhost:5050';
const ROOT = '/home/hatch/workspace/goals/goal-10/hidden_files/capstone-build';
const OUT = path.join(ROOT, 'med_appt', 'screenshots');
const shot = (name) => path.join(OUT, name);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on('pageerror', (e) => console.log('pageerror:', e.message));
const snap = async (name) => { await page.screenshot({ path: shot(name) }); console.log('shot', name); };

// ---------- Phase A: fresh, logged-out state ----------
await page.goto(BASE + '/#/', { waitUntil: 'networkidle' });
await snap('landing-page.png');
await snap('home.png');

await page.fill('.search-bar input', 'Dentist');
await page.click('.search-bar button[type=submit]');
await page.waitForSelector('.search-results .doctor-card');
await snap('homepage-search.png');

await page.goto(BASE + '/#/login', { waitUntil: 'networkidle' });
await snap('login-page.png');
await snap('login.png');

await page.goto(BASE + '/#/signup', { waitUntil: 'networkidle' });
await page.fill('#name', 'Alex Morgan');
await page.fill('#email', 'alex.morgan@example.com');
await page.fill('#phone', '5551234567');
await page.fill('#password', 'health123');
await page.selectOption('#role', 'Patient');
await snap('signup.png');

// ---------- Phase B: sign up, then use the app ----------
await page.click('.auth-card button[type=submit]');
await page.waitForSelector('.nav-user');

await page.goto(BASE + '/#/find-doctor', { waitUntil: 'networkidle' });
await page.fill('.find-controls input', 'Dentist');
await page.waitForTimeout(500);
await snap('find-doctor-search-page.png');
await snap('find_doctor.png');
await page.locator('.doctor-grid .doctor-card').first().screenshot({ path: shot('doctor_card.png') });
console.log('shot doctor_card.png');

// Booking form (filled), then submit
await page.click('.doctor-grid .doctor-card:first-child button:has-text("Book Appointment")');
await page.waitForSelector('.booking-form');
await page.fill('#date', '2026-12-24');
await page.click('.slot-btn:nth-child(2)');
await snap('appointment-form-page.png');
await snap('appointment_form.png');
await page.click('.booking-form button[type=submit]');
await page.waitForSelector('.notification-card');
await snap('notification-page.png');
await snap('notification.png');
await snap('appointment.png');

// Instant consultation form (new two-field version), filled
await page.goto(BASE + '/#/instant-consultation', { waitUntil: 'networkidle' });
await page.fill('#ic-name', 'Alex Morgan');
await page.fill('#ic-phone', '5551234567');
await snap('consultation.png');
await page.click('.booking-form button[type=submit]');
await page.waitForSelector('.notification-card');

// Review form (filled, pre-submit), then submit for the reviews list
await page.goto(BASE + '/#/reviews', { waitUntil: 'networkidle' });
await page.fill('#reviewer-name', 'Alex Morgan');
await page.selectOption('#doctor', { index: 1 });
await page.click('.star-row .star:nth-child(5)');
await page.fill('#comments', 'Dr. Jiao Yang was thorough and kind. The booking process was smooth.');
await snap('review-form-page.png');
await snap('give_reviews.png');
await page.click('.review-form button[type=submit]');
await page.waitForSelector('.popup-box');
await page.click('.popup-box button:has-text("Close")');
await page.waitForTimeout(400);
await snap('reviews.png');

// Profile
await page.goto(BASE + '/#/profile', { waitUntil: 'networkidle' });
await snap('profile-card-page.png');
await snap('profile.png');
await page.locator('.profile-card').screenshot({ path: shot('profile_card.png') });
console.log('shot profile_card.png');

// Logout state
await page.click('.navbar button:has-text("Logout")');
await page.waitForTimeout(500);
await page.goto(BASE + '/#/', { waitUntil: 'networkidle' });
await snap('logout.png');

// ---------- Patient report view + PDF ----------
const reportUrl = 'file://' + path.join(ROOT, 'work', 'patient-report.html');
await page.setViewportSize({ width: 1240, height: 1400 });
await page.goto(reportUrl, { waitUntil: 'networkidle' });
await page.screenshot({ path: shot('patient_report.png'), fullPage: true });
console.log('shot patient_report.png');
await page.pdf({
  path: path.join(ROOT, 'submission', 'patient_report.pdf'),
  format: 'A4',
  printBackground: true,
});
console.log('pdf patient_report.pdf written');

await browser.close();
console.log('ALL SHOTS DONE');
