import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { getAppointments, getUser } from '../../data';

function ProfileCard() {
  const [user, setUser] = useState(getUser());
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(user || { name: '', email: '', phone: '' });
  const appointments = getAppointments();

  if (!user) {
    return (
      <div className="page">
        <h1>My Profile</h1>
        <div className="empty-card">
          <p>Please log in to view your profile.</p>
          <Link to="/login" className="btn btn-primary">Login</Link>
        </div>
      </div>
    );
  }

  const save = (e) => {
    e.preventDefault();
    localStorage.setItem('user', JSON.stringify(form));
    const registered = JSON.parse(localStorage.getItem('registeredUser') || '{}');
    localStorage.setItem('registeredUser', JSON.stringify({ ...registered, ...form }));
    setUser(form);
    setEditing(false);
    window.dispatchEvent(new Event('auth-change'));
  };

  return (
    <div className="page">
      <h1>My Profile</h1>
      <div className="profile-card">
        <div className="profile-avatar">{user.name.split(' ').map(w => w[0]).join('')}</div>
        {!editing ? (
          <>
            <h2>{user.name}</h2>
            <div className="profile-rows">
              <p><strong>Email:</strong> {user.email}</p>
              <p><strong>Phone:</strong> {user.phone}</p>
              <p><strong>Upcoming Appointments:</strong> {appointments.length}</p>
            </div>
            <button className="btn btn-primary" onClick={() => { setForm(user); setEditing(true); }}>Edit Profile</button>
          </>
        ) : (
          <form className="profile-form" onSubmit={save}>
            <label htmlFor="pname">Name</label>
            <input id="pname" type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <label htmlFor="pemail">Email</label>
            <input id="pemail" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <label htmlFor="pphone">Phone</label>
            <input id="pphone" type="tel" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <button type="submit" className="btn btn-primary btn-block">Save Changes</button>
          </form>
        )}
      </div>
    </div>
  );
}

export default ProfileCard;
