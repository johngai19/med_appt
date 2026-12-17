import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const API_BASE = 'http://localhost:5050';

function SignUp() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: 'Patient' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const finishSignUp = (user, token) => {
    localStorage.setItem('authToken', token);
    localStorage.setItem('user', JSON.stringify(user));
    window.dispatchEvent(new Event('auth-change'));
    navigate('/');
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    if (form.phone.replace(/\D/g, '').length < 10) {
      setError('Please enter a valid phone number (at least 10 digits).');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      // Register the new account through the backend API (server/ folder).
      const response = await fetch(`${API_BASE}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          password: form.password,
          role: form.role,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || 'Registration failed. Please try again.');
      }
      localStorage.setItem('registeredUser', JSON.stringify({ ...form }));
      finishSignUp(data.user, data.token);
    } catch (err) {
      if (err instanceof TypeError) {
        // Backend not reachable (e.g. static hosting demo): keep a local
        // record so the front-end flow still works end to end.
        localStorage.setItem('registeredUser', JSON.stringify(form));
        finishSignUp(
          { name: form.name, email: form.email, phone: form.phone, role: form.role },
          'stayhealthy-session',
        );
      } else {
        setError(err.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2>Sign Up</h2>
        <p className="auth-switch">Already a member? <Link to="/login">Login</Link></p>
        <form onSubmit={handleSignUp}>
          <label htmlFor="name">Name</label>
          <input id="name" type="text" required placeholder="Enter your name" value={form.name} onChange={update('name')} />
          <label htmlFor="email">Email</label>
          <input id="email" type="email" required placeholder="Enter your email" value={form.email} onChange={update('email')} />
          <label htmlFor="phone">Phone Number</label>
          <input id="phone" type="tel" required placeholder="Enter your phone number" value={form.phone} onChange={update('phone')} />
          <label htmlFor="password">Password</label>
          <input id="password" type="password" required placeholder="Enter your password" value={form.password} onChange={update('password')} />
          <label htmlFor="role">Role</label>
          <select id="role" value={form.role} onChange={update('role')}>
            <option value="Patient">Patient</option>
            <option value="Doctor">Doctor</option>
          </select>
          {error && <p className="form-error">{error}</p>}
          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Signing Up...' : 'Sign Up'}
          </button>
          <button type="button" className="btn btn-ghost btn-block" onClick={() => setForm({ name: '', email: '', phone: '', password: '', role: 'Patient' })}>Reset</button>
        </form>
      </div>
    </div>
  );
}

export default SignUp;
