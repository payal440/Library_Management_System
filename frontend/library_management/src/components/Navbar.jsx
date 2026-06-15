import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthService from '../service/AuthService';
import './Navbar.css';

function Navbar() {
  const [role, setRole] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setRole(localStorage.getItem('role')?.toLowerCase() || '');
  }, [location]);

  const handleLogout = async () => {
    try {
      await AuthService.logout();
    } catch (logoutError) {
      console.warn('Logout API failed, clearing client state', logoutError);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      localStorage.removeItem('userId');
      navigate('/login');
    }
  };

  const handleProfile = async () => {
    try {
      await AuthService.getProfile();
    } catch (error) {
      console.warn('Profile API failed, redirecting to profile page', error);
    }
    navigate('/profile');
  };

  return (
    <header className="navbar">
      <div className="navbar-brand">
        <Link to="/books" className="brand-link">
          Library Management
        </Link>
      </div>

      <nav className="navbar-links">
        <Link to="/books" className="nav-link">
          Books
        </Link>
        {role === 'user' && (
          <button type="button" className="nav-button" onClick={handleProfile}>
            View Profile
          </button>
        )}
      </nav>

      <div className="navbar-actions">
        {role && <span className="navbar-role">Signed in as {role}</span>}
        <button type="button" className="btn-logout" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </header>
  );
}

export default Navbar;

