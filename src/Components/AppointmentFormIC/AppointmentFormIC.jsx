import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { doctors, getUser, saveAppointment } from '../../data';

// AppointmentFormIC — Instant Consultation booking form.
// Unlike the scheduled AppointmentForm, an instant consultation connects the
// patient with the selected doctor right away (video or phone), so instead of
// a date / time-slot picker it asks for the consultation mode and the reason
// for the visit, then confirms immediately.
function AppointmentFormIC() {
  const navigate = useNavigate();
  const user = getUser();

  const [form, setForm] = useState({
    doctor: doctors[0].name,
    mode: 'Video Call',
    patientName: user ? user.name : '',
    phone: user ? user.phone : '',
    reason: '',
  });
  const [error, setError] = useState('');

  const doctor = doctors.find((d) => d.name === form.doctor) || doctors[0];
  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.patientName.trim() || !form.phone.trim()) {
      setError('Please enter the patient name and phone number.');
      return;
    }
    saveAppointment({
      id: Date.now(),
      doctor: doctor.name,
      speciality: doctor.speciality,
      patientName: form.patientName,
      phone: form.phone,
      date: new Date().toISOString().slice(0, 10),
      slot: `Instant Consultation (${form.mode})`,
    });
    navigate('/notifications');
  };

  return (
    <div className="page">
      <h1>Instant Consultation</h1>
      <p className="page-sub">Need help now? Connect with a doctor immediately — no appointment slot needed.</p>
      <div className="booking-layout">
        <div className="doctor-card booking-doctor">
          <div className="doctor-avatar">{doctor.name.replace('Dr. ', '').split(' ').map(w => w[0]).join('')}</div>
          <h3>{doctor.name}</h3>
          <p className="doctor-spec">{doctor.speciality}</p>
          <p className="doctor-exp">{doctor.experience} years experience</p>
          <p className="doctor-rating">★ {doctor.rating} ({doctor.reviews} reviews)</p>
          <p className="form-success">● Available now</p>
        </div>
        <form className="booking-form" onSubmit={handleSubmit}>
          <label htmlFor="ic-doctor">Choose a Doctor</label>
          <select id="ic-doctor" value={form.doctor} onChange={update('doctor')}>
            {doctors.map((d) => (
              <option key={d.name} value={d.name}>{d.name} — {d.speciality}</option>
            ))}
          </select>
          <label>Consultation Mode</label>
          <div className="slot-grid">
            {['Video Call', 'Phone Call'].map((mode) => (
              <button
                type="button" key={mode}
                className={`slot-btn ${form.mode === mode ? 'slot-selected' : ''}`}
                onClick={() => setForm({ ...form, mode })}
              >
                {mode}
              </button>
            ))}
          </div>
          <label htmlFor="ic-name">Patient Name</label>
          <input id="ic-name" type="text" required value={form.patientName} onChange={update('patientName')} placeholder="Enter patient name" />
          <label htmlFor="ic-phone">Phone Number</label>
          <input id="ic-phone" type="tel" required value={form.phone} onChange={update('phone')} placeholder="Enter phone number" />
          <label htmlFor="ic-reason">Reason for Consultation</label>
          <textarea
            id="ic-reason" rows="4" value={form.reason} onChange={update('reason')}
            placeholder="Briefly describe your symptoms or concern…"
          />
          {error && <p className="form-error">{error}</p>}
          <button type="submit" className="btn btn-primary btn-block">Connect Now</button>
        </form>
      </div>
    </div>
  );
}

export default AppointmentFormIC;
