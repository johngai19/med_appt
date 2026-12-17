export const specialities = [
  'Dentist',
  'Gynecologist/obstetrician',
  'General Physician',
  'Dermatologist',
  'Ear-nose-throat (ENT) Specialist',
  'Homeopath',
  'Ayurveda',
];

export const doctors = [
  { name: 'Dr. Jiao Yang', speciality: 'Dentist', experience: 9, rating: 4.8, reviews: 132 },
  { name: 'Dr. Denis Raj', speciality: 'Dentist', experience: 14, rating: 4.9, reviews: 210 },
  { name: 'Dr. Lyn Christie', speciality: 'Gynecologist/obstetrician', experience: 12, rating: 4.7, reviews: 98 },
  { name: 'Dr. Sarah Johnson', speciality: 'General Physician', experience: 11, rating: 4.8, reviews: 176 },
  { name: 'Dr. Michael Chen', speciality: 'General Physician', experience: 7, rating: 4.6, reviews: 84 },
  { name: 'Dr. Priya Nair', speciality: 'Dermatologist', experience: 10, rating: 4.9, reviews: 154 },
  { name: 'Dr. Alan Wright', speciality: 'Ear-nose-throat (ENT) Specialist', experience: 15, rating: 4.7, reviews: 121 },
  { name: 'Dr. Meera Kapoor', speciality: 'Homeopath', experience: 8, rating: 4.5, reviews: 67 },
  { name: 'Dr. Arjun Rao', speciality: 'Ayurveda', experience: 13, rating: 4.6, reviews: 73 },
];

export function getUser() {
  try { return JSON.parse(localStorage.getItem('user')); } catch { return null; }
}
export function getAppointments() {
  try { return JSON.parse(localStorage.getItem('appointments')) || []; } catch { return []; }
}
export function saveAppointment(appt) {
  const list = getAppointments();
  list.push({ status: 'Confirmed', ...appt });
  localStorage.setItem('appointments', JSON.stringify(list));
  window.dispatchEvent(new Event('appointment-change'));
}
export function updateAppointmentStatus(id, status) {
  const list = getAppointments().map((a) => (a.id === id ? { ...a, status } : a));
  localStorage.setItem('appointments', JSON.stringify(list));
  window.dispatchEvent(new Event('appointment-change'));
  return list;
}
export function getReviews() {
  try { return JSON.parse(localStorage.getItem('reviews')) || []; } catch { return []; }
}
