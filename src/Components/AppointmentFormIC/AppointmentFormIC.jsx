import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { doctors, getUser, saveAppointment } from '../../data';

// AppointmentFormIC — Instant Consultation booking form.
// An instant consultation connects the patient with the next available
// doctor right away, so instead of a scheduled-appointment form it only
// asks for the patient's Name and Phone Number, then confirms the
// consultation immediately and records it with the other appointments.
function AppointmentFormIC() {
  const navigate = useNavigate();
  const user = getUser();

  const [form, setForm] = useState({
    patientName: user ? user.name : '',
    phone: user ? user.phone : '',
  });
  const [error, setError] = useState('');

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.patientName.trim() || !form.phone.trim()) {
      setError('Please enter your name and phone number.');
      return;
    }
    const doctor = doctors[0]; // on-call doctor for instant consultations
    saveAppointment({
      id: Date.now(),
      doctor: doctor.name,
      speciality: doctor.speciality,
      patientName: form.patientName,
      phone: form.phone,
      date: new Date().toISOString().slice(0, 10),
      slot: 'Instant Consultation',
    });
    navigate('/notifications');
  };

  return (
    <div className="page">
      <h1>Instant Consultation</h1>
      <p className="page-sub">
        Need help now? Enter your name and phone number and we will connect
        you with the next available doctor right away — no appointment slot
        needed.
      </p>
      <form className="booking-form ic-form" onSubmit={handleSubmit}>
        <label htmlFor="ic-name">Name</label>
        <input
          id="ic-name" type="text" required value={form.patientName}
          onChange={update('patientName')} placeholder="Enter your name"
        />
        <label htmlFor="ic-phone">Phone Number</label>
        <input
          id="ic-phone" type="tel" required value={form.phone}
          onChange={update('phone')} placeholder="Enter your phone number"
        />
        {error && <p className="form-error">{error}</p>}
        <button type="submit" className="btn btn-primary btn-block">Connect Now</button>
      </form>
    </div>
  );
}

export default AppointmentFormIC;
