import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getUser } from '../../data';

function Navbar() {
  const [user, setUser] = useState(getUser());
  const navigate = useNavigate();

  useEffect(() => {
    const sync = () => setUser(getUser());
    window.addEventListener('storage', sync);
    window.addEventListener('auth-change', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('auth-change', sync);
    };
  }, []);

  const logout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    window.dispatchEvent(new Event('auth-change'));
    navigate('/');
  };

  return (
    <nav className="navbar">
      <Link to="/" className="logo">StayHealthy<span className="logo-plus">+</span></Link>
      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/find-doctor">Find a Doctor</Link>
        <Link to="/reviews">Reviews</Link>
        <Link to="/notifications">Notifications</Link>
        {user ? (
          <>
            <Link to="/profile" className="nav-user">Hello, {user.name.split(' ')[0]}</Link>
            <button className="btn btn-outline" onClick={logout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/signup" className="btn btn-outline">Sign Up</Link>
            <Link to="/login" className="btn btn-primary">Login</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
