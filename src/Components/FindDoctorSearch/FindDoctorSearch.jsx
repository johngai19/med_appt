import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { doctors, specialities } from '../../data';
import DoctorCard from '../DoctorCard/DoctorCard';

function FindDoctorSearch() {
  const [query, setQuery] = useState('');
  const [speciality, setSpeciality] = useState('');

  const results = useMemo(() => {
    return doctors.filter((d) => {
      const matchesQuery =
        !query ||
        d.name.toLowerCase().includes(query.toLowerCase()) ||
        d.speciality.toLowerCase().includes(query.toLowerCase());
      const matchesSpec = !speciality || d.speciality === speciality;
      return matchesQuery && matchesSpec;
    });
  }, [query, speciality]);

  return (
    <div className="page">
      <h1>Find a Doctor</h1>
      <p className="page-sub">Search for doctors by name or speciality and book an appointment instantly.</p>
      <div className="find-controls">
        <input
          type="text"
          placeholder="Search doctors, clinics, specialities…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search doctors"
        />
        <select value={speciality} onChange={(e) => setSpeciality(e.target.value)} aria-label="Filter by speciality">
          <option value="">All Specialities</option>
          {specialities.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <div className="find-nav-links">
        <Link to="/appointment" className="btn btn-primary">Book an Appointment</Link>
        <Link to="/reviews" className="btn btn-outline">Give a Review</Link>
        <Link to="/instant-consultation" className="btn btn-outline">Instant Consultation</Link>
      </div>
      <h2 className="results-heading">{results.length} doctors available</h2>
      <div className="doctor-grid">
        {results.map((d) => <DoctorCard key={d.name} doctor={d} />)}
      </div>
      {results.length === 0 && <p>No doctors match your search criteria.</p>}
    </div>
  );
}

export default FindDoctorSearch;
