import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { doctors, getUser, saveAppointment } from '../../data';

const timeSlots = ['09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'];

function AppointmentForm() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const doctorName = params.get('doctor') || doctors[0].name;
  const doctor = doctors.find((d) => d.name === doctorName) || doctors[0];
  const user = getUser();

  const [form, setForm] = useState({
    patientName: user ? user.name : '',
    phone: user ? user.phone : '',
    date: '',
    slot: '',
  });
  const [error, setError] = useState('');

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.date || !form.slot) {
      setError('Please choose an appointment date and a time slot.');
      return;
    }
    saveAppointment({
      id: Date.now(),
      doctor: doctor.name,
      speciality: doctor.speciality,
      patientName: form.patientName,
      phone: form.phone,
      date: form.date,
      slot: form.slot,
    });
    navigate('/notifications');
  };

  return (
    <div className="page">
      <h1>Book an Appointment</h1>
      <div className="booking-layout">
        <div className="doctor-card booking-doctor">
          <div className="doctor-avatar">{doctor.name.replace('Dr. ', '').split(' ').map(w => w[0]).join('')}</div>
          <h3>{doctor.name}</h3>
          <p className="doctor-spec">{doctor.speciality}</p>
          <p className="doctor-exp">{doctor.experience} years experience</p>
          <p className="doctor-rating">★ {doctor.rating} ({doctor.reviews} reviews)</p>
        </div>
        <form className="booking-form" onSubmit={handleSubmit}>
          <label htmlFor="patientName">Patient Name</label>
          <input id="patientName" type="text" required value={form.patientName} onChange={update('patientName')} placeholder="Enter patient name" />
          <label htmlFor="phone">Phone Number</label>
          <input id="phone" type="tel" required value={form.phone} onChange={update('phone')} placeholder="Enter phone number" />
          <label htmlFor="date">Appointment Date</label>
          <input id="date" type="date" required value={form.date} onChange={update('date')} />
          <label>Time Slot</label>
          <div className="slot-grid">
            {timeSlots.map((slot) => (
              <button
                type="button" key={slot}
                className={`slot-btn ${form.slot === slot ? 'slot-selected' : ''}`}
                onClick={() => setForm({ ...form, slot })}
              >
                {slot}
              </button>
            ))}
          </div>
          {error && <p className="form-error">{error}</p>}
          <button type="submit" className="btn btn-primary btn-block">Confirm Booking</button>
        </form>
      </div>
    </div>
  );
}

export default AppointmentForm;
