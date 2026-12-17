import React, { useState } from 'react';
import { doctors, getReviews } from '../../data';
import Popup from '../Popup/Popup';

// GiveReviews — review form. The patient enters their Name, picks the
// doctor, gives a star rating and a written review. On submit, a Popup
// confirms "Review Given" and the Give Review button becomes disabled.
function GiveReviews() {
  const [form, setForm] = useState({ name: '', doctor: '', rating: 0, comments: '' });
  const [reviews, setReviews] = useState(getReviews());
  const [submitted, setSubmitted] = useState(false);
  const [showPopup, setShowPopup] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const entry = { id: Date.now(), ...form };
    const list = [...reviews, entry];
    localStorage.setItem('reviews', JSON.stringify(list));
    setReviews(list);
    setSubmitted(true);
    setShowPopup(true);
  };

  return (
    <div className="page">
      <h1>Give Your Review</h1>
      <p className="page-sub">Your feedback helps other patients choose the right doctor.</p>
      <div className="review-layout">
        <form className="review-form" onSubmit={handleSubmit}>
          <label htmlFor="reviewer-name">Name</label>
          <input
            id="reviewer-name" type="text" required placeholder="Enter your name"
            value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <label htmlFor="doctor">Doctor</label>
          <select
            id="doctor" required value={form.doctor}
            onChange={(e) => setForm({ ...form, doctor: e.target.value })}
          >
            <option value="">Select a doctor</option>
            {doctors.map((d) => <option key={d.name} value={d.name}>{d.name} — {d.speciality}</option>)}
          </select>
          <label>Rating</label>
          <div className="star-row" role="radiogroup" aria-label="Rating">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                type="button" key={n}
                className={`star ${form.rating >= n ? 'star-on' : ''}`}
                onClick={() => setForm({ ...form, rating: n })}
                aria-label={`${n} star`}
              >★</button>
            ))}
          </div>
          <label htmlFor="comments">Your Review</label>
          <textarea
            id="comments" rows="5" required placeholder="Share your experience with this doctor…"
            value={form.comments} onChange={(e) => setForm({ ...form, comments: e.target.value })}
          />
          {submitted && <p className="form-success">Review Given</p>}
          <button
            type="submit" className="btn btn-primary btn-block"
            disabled={submitted}
          >
            Give Review
          </button>
        </form>
        <div className="review-list">
          <h2>Recent Reviews</h2>
          {reviews.length === 0 && <p>No reviews yet. Be the first to share your experience.</p>}
          {reviews.map((r) => (
            <div className="review-card" key={r.id}>
              <h3>{r.doctor}</h3>
              <p className="doctor-rating">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</p>
              <p>{r.comments}</p>
              {r.name && <p className="review-author">Review by {r.name}</p>}
            </div>
          ))}
        </div>
      </div>
      <Popup show={showPopup} onClose={() => setShowPopup(false)}>
        <h2>Review Given</h2>
        <p>
          Thank you{form.name ? `, ${form.name}` : ''}! Your review
          {form.doctor ? ` for ${form.doctor}` : ''} has been submitted successfully.
        </p>
      </Popup>
    </div>
  );
}

export default GiveReviews;
