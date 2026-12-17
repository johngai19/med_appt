import React from 'react';
import { useNavigate } from 'react-router-dom';

function DoctorCard({ doctor }) {
  const navigate = useNavigate();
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
    </div>
  );
}

export default DoctorCard;
