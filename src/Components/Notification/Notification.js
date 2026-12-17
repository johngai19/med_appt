import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getAppointments, updateAppointmentStatus } from '../../data';

// Notification — appointment notification panel.
//
// It is rendered in App.jsx as an independent element alongside Navbar
// (outside the Navbar component), so a booking confirmation or a
// cancellation is visible from every page. The dedicated Notifications
// page reuses it in its full variant to list every appointment card.
function Notification({ full = false, showEmpty = false }) {
  const [appointments, setAppointments] = useState(getAppointments());
  const location = useLocation();

  useEffect(() => {
    setAppointments(getAppointments());
  }, [location.pathname]);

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
  const cancel = (id) => {
    updateAppointmentStatus(id, 'Cancelled');
    setAppointments(getAppointments());
  };

  if (appointments.length === 0) {
    if (!showEmpty) return null;
    return (
      <div className="empty-card">
        <p>You have no appointments yet.</p>
        <Link to="/find-doctor" className="btn btn-primary">Find a Doctor</Link>
      </div>
    );
  }

  if (!full) {
    return (
      <div className="notification-banner" role="status">
        {appointments.map((a) => (
          <div className="notification-banner-item" key={a.id}>
            <span className="notification-banner-text">
              🔔 <strong>{statusOf(a) === 'Cancelled' ? 'Appointment Cancelled' : 'Appointment Confirmed!'}</strong>
              {' '}{a.doctor} ({a.speciality}) · Patient: {a.patientName} · {a.date} · {a.slot} · Status: {statusOf(a)}
            </span>
            {statusOf(a) !== 'Cancelled' && (
              <button className="btn btn-outline btn-small" onClick={() => cancel(a.id)}>Cancel Appointment</button>
            )}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="notification-list">
      {appointments.map((a) => (
        <div className="notification-card" key={a.id}>
          <div className="notification-icon">🔔</div>
          <div className="notification-body">
            <h3>{statusOf(a) === 'Cancelled' ? 'Appointment Cancelled' : 'Appointment Confirmed!'}</h3>
            <p><strong>Doctor:</strong> {a.doctor} ({a.speciality})</p>
            <p><strong>Patient:</strong> {a.patientName}</p>
            <p><strong>Date:</strong> {a.date}</p>
            <p><strong>Time:</strong> {a.slot}</p>
            <p><strong>Status:</strong> {statusOf(a)}</p>
          </div>
          {statusOf(a) !== 'Cancelled' && (
            <button className="btn btn-outline" onClick={() => cancel(a.id)}>Cancel Appointment</button>
          )}
        </div>
      ))}
    </div>
  );
}

export default Notification;
