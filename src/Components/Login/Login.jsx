import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const API_BASE = 'http://localhost:5050';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const finishLogin = (user, token) => {
    localStorage.setItem('authToken', token);
    localStorage.setItem('user', JSON.stringify(user));
    window.dispatchEvent(new Event('auth-change'));
    navigate('/');
  };

  const localFallbackLogin = () => {
    let registered = null;
    try { registered = JSON.parse(localStorage.getItem('registeredUser')); } catch { registered = null; }
    if (registered && registered.email === email && registered.password === password) {
      finishLogin(
        { name: registered.name, email: registered.email, phone: registered.phone, role: registered.role },
        'stayhealthy-session',
      );
    } else if (!registered) {
      setError('No account found for this email. Please sign up first.');
    } else {
      setError('Invalid email or password. Please try again.');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      // Authenticate through the backend API (server/ folder).
      const response = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || 'Login failed. Please try again.');
      }
      finishLogin(data.user, data.token);
    } catch (err) {
      if (err instanceof TypeError) {
        // Backend not reachable (e.g. static hosting demo): fall back to the
        // locally stored registration so the demo flow still works.
        localFallbackLogin();
      } else {
        setError(err.message === 'Invalid email or password'
          ? 'Invalid email or password. Please try again.'
          : err.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2>Login</h2>
        <p className="auth-switch">Are you a new member? <Link to="/signup">Sign Up Here</Link></p>
        <form onSubmit={handleLogin}>
          <label htmlFor="email">Email</label>
          <input
            id="email" type="email" required placeholder="Enter your email"
            value={email} onChange={(e) => setEmail(e.target.value)}
          />
          <label htmlFor="password">Password</label>
          <input
            id="password" type="password" required placeholder="Enter your password"
            value={password} onChange={(e) => setPassword(e.target.value)}
          />
          {error && <p className="form-error">{error}</p>}
          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Logging In...' : 'Login'}
          </button>
          <button
            type="button" className="btn btn-ghost btn-block"
            onClick={() => { setEmail(''); setPassword(''); setError(''); }}
          >
            Reset
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;
