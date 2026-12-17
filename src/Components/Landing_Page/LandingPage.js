import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { doctors, specialities } from '../../data';
import DoctorCard from '../DoctorCard/DoctorCard';

function LandingPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = query.trim().toLowerCase();
    const matched = doctors.filter(
      (d) => d.speciality.toLowerCase().includes(q) || d.name.toLowerCase().includes(q)
    );
    setResults(matched);
    setSearched(true);
  };

  return (
    <div className="landing">
      <section className="hero">
        <h1>Your Health, <span className="accent">Our Responsibility</span></h1>
        <p className="hero-sub">
          StayHealthy connects you with trusted doctors in your city. Search by
          speciality, book an appointment in minutes, and manage your visits in
          one place.
        </p>
        <form className="search-bar" onSubmit={handleSearch}>
          <input
            type="text"
            list="speciality-list"
            placeholder="Search a speciality — e.g. Dentist"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search doctors by speciality"
          />
          <datalist id="speciality-list">
            {specialities.map((s) => <option key={s} value={s} />)}
          </datalist>
          <button type="submit" className="btn btn-primary">Search Doctors</button>
        </form>
        {searched && (
          <div className="search-results">
            <h2>{results.length} doctor(s) found{query ? ` for “${query}”` : ''}</h2>
            <div className="doctor-grid">
              {results.map((d) => <DoctorCard key={d.name} doctor={d} />)}
            </div>
            {results.length === 0 && <p>No doctors match your search. Try another speciality.</p>}
          </div>
        )}
      </section>

      <section className="services">
        <h2>Our Services</h2>
        <div className="service-grid">
          <Link to="/instant-consultation" className="service-card">
            <div className="service-icon">🩺</div>
            <h3>Instant Consultation</h3>
            <p>Talk to a doctor right away for urgent, non-emergency concerns.</p>
          </Link>
          <div className="service-card">
            <div className="service-icon">📅</div>
            <h3>Book Appointments</h3>
            <p>Browse verified doctors and reserve a time slot that suits you.</p>
          </div>
          <div className="service-card">
            <div className="service-icon">💡</div>
            <h3>Health Tips &amp; Guidance</h3>
            <p>Practical, doctor-reviewed guidance for everyday wellbeing.</p>
          </div>
          <div className="service-card">
            <div className="service-icon">⭐</div>
            <h3>Patient Reviews</h3>
            <p>Read real patient feedback and rate your own consultation.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default LandingPage;
