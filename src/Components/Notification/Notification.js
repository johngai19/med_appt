import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { getAppointments } from '../../data';

function Notification() {
  const [appointments, setAppointments] = useState(getAppointments());

  const cancel = (id) => {
    const remaining = appointments.filter((a) => a.id !== id);
    localStorage.setItem('appointments', JSON.stringify(remaining));
    setAppointments(remaining);
  };

  return (
    <div className="page">
      <h1>Notifications</h1>
      <p className="page-sub">Your appointment confirmations and updates appear here.</p>
      {appointments.length === 0 && (
        <div className="empty-card">
          <p>You have no appointments yet.</p>
          <Link to="/find-doctor" className="btn btn-primary">Find a Doctor</Link>
        </div>
      )}
      <div className="notification-list">
        {appointments.map((a) => (
          <div className="notification-card" key={a.id}>
            <div className="notification-icon">🔔</div>
            <div className="notification-body">
              <h3>Appointment Confirmed!</h3>
              <p><strong>Doctor:</strong> {a.doctor} ({a.speciality})</p>
              <p><strong>Patient:</strong> {a.patientName}</p>
              <p><strong>Date:</strong> {a.date}</p>
              <p><strong>Time:</strong> {a.slot}</p>
            </div>
            <button className="btn btn-outline" onClick={() => cancel(a.id)}>Cancel Appointment</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Notification;
