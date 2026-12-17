import React from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import Navbar from './Components/Navbar/Navbar';
import LandingPage from './Components/Landing_Page/LandingPage';
import Login from './Components/Login/Login';
import SignUp from './Components/Sign_Up/Sign_Up';
import FindDoctorSearch from './Components/FindDoctorSearch/FindDoctorSearch';
import AppointmentForm from './Components/AppointmentForm/AppointmentForm';
import AppointmentFormIC from './Components/AppointmentFormIC/AppointmentFormIC';
import Notification from './Components/Notification/Notification';
import GiveReviews from './Components/GiveReviews/GiveReviews';
import ProfileCard from './Components/ProfileCard/ProfileCard';

function App() {
  return (
    <HashRouter>
      <Navbar />
      <Notification />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/find-doctor" element={<FindDoctorSearch />} />
        <Route path="/appointment" element={<AppointmentForm />} />
        <Route path="/instant-consultation" element={<AppointmentFormIC />} />
        <Route
          path="/notifications"
          element={(
            <div className="page">
              <h1>Notifications</h1>
              <p className="page-sub">Your appointment confirmations and updates appear here.</p>
              <Notification full showEmpty />
            </div>
          )}
        />
        <Route path="/reviews" element={<GiveReviews />} />
        <Route path="/profile" element={<ProfileCard />} />
      </Routes>
      <footer className="footer">
        <p>StayHealthy — Medical Appointment Booking. Your health, our responsibility.</p>
      </footer>
    </HashRouter>
  );
}

export default App;
