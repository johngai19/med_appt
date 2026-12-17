import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAppointments, updateAppointmentStatus } from '../../data';

// DoctorCard — doctor summary card with a Book Appointment action.
// When the signed-in patient already has a confirmed appointment with
// this doctor, the card also shows a Cancel Appointment control; using
// it updates that appointment's state to Cancelled and the card (and
// the notification panel) reflect the new state immediately.
function DoctorCard({ doctor }) {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState(getAppointments());

  useEffect(() => {
    const sync = () => setAppointments(getAppointments());
    window.addEventListener('appointment-change', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('appointment-change', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const statusOf = (a) => a.status || 'Confirmed';
  const mine = appointments.filter((a) => a.doctor === doctor.name);
  const active = mine.find((a) => statusOf(a) === 'Confirmed');
  const cancelled = !active && mine.find((a) => statusOf(a) === 'Cancelled');

  const handleCancelAppointment = () => {
    if (!active) return;
    updateAppointmentStatus(active.id, 'Cancelled');
    setAppointments(getAppointments());
  };

  return (
    <div className="doctor-card">
      <div className="doctor-avatar">{doctor.name.replace('Dr. ', '').split(' ').map(w => w[0]).join('')}</div>
      <h3>{doctor.name}</h3>
      <p className="doctor-spec">{doctor.speciality}</p>
      <p className="doctor-exp">{doctor.experience} years experience</p>
      <p className="doctor-rating">★ {doctor.rating} ({doctor.reviews} reviews)</p>
      <button
        className="btn btn-primary btn-block"
        onClick={() => navigate(`/appointment?doctor=${encodeURIComponent(doctor.name)}`)}
      >
        Book Appointment
      </button>
      {active && (
        <>
          <p className="doctor-status form-success">
            Appointment booked: {active.date}, {active.slot} · Status: Confirmed
          </p>
          <button className="btn btn-outline btn-block" onClick={handleCancelAppointment}>
            Cancel Appointment
          </button>
        </>
      )}
      {cancelled && (
        <p className="doctor-status form-error">Appointment Cancelled</p>
      )}
    </div>
  );
}

export default DoctorCard;
