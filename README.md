# StayHealthy — Medical Appointment Booking

## Project Title

**StayHealthy — Medical Appointment Booking** — the StayHealthy front-end capstone application.

## Description

Medical Appointment Booking (StayHealthy) is a React web application that helps
patients in underserved and remote areas find doctors and book medical
appointments online. Patients can search for doctors by speciality, view doctor
profiles with experience and patient ratings, sign up and log in, book an
appointment by choosing a date and time slot, receive an on-screen notification
confirming the booking, submit reviews for doctors they have visited, and manage
their personal profile. Sign Up and Login are handled by a real backend API in
the `server/` folder (Node.js): the Sign Up page posts to
`POST /api/auth/register` and the Login page posts to `POST /api/auth/login`.
The same server also hosts the production front-end build from `server/build`.

## Keywords

Medical Appointment Booking, StayHealthy, React, doctor search, online
appointment scheduling, healthcare front end, patient reviews, telemedicine,
IBM Front-End Developer Capstone.

## Features

- **Landing page** with a speciality search bar that lists matching doctors.
- **Sign Up / Login** backed by the Node.js auth API in `server/`
  (`POST /api/auth/register`, `POST /api/auth/login`), with client-side
  validation and session persistence.
- **Find a Doctor** page with live search and speciality filtering.
- **Doctor cards** showing speciality, years of experience and ratings.
- **Appointment booking form** with date picker and selectable time slots.
- **Notifications page** listing confirmed appointments, with cancellation.
- **Review form** with star rating and comments, plus a recent-reviews feed.
- **Profile card** showing the signed-in patient's details, editable in place.

## How to Run

```bash
npm install
npm run build    # production build, generated into server/build
cd server && node server.js   # backend + app on http://localhost:5050
```

For front-end development only:

```bash
npm run dev      # development server (http://localhost:5173)
```

## Deployment

Deployment URL: https://johngai19.github.io/med_appt/

## Author

Author: Zhiyong Wei

## Screenshots

See the `screenshots/` folder for walkthrough captures of every page.
