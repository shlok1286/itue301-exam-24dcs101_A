import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ClipboardList, LogIn, LogOut, Menu, PackagePlus, PackageSearch, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './NavBar.css';

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  function handleLogout() {
    setMenuOpen(false);
    logout();
    navigate('/');
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  const brandTarget = !token
    ? '/'
    : role === 'agent'
    ? '/agent'
    : role === 'customer'
    ? '/my-parcels'
    : '/';

  const displayIdentifier = customer?.name || customer?.email || '';
  const roleLabel = role ? String(role).toUpperCase() : '';
  const userChipText = displayIdentifier
    ? roleLabel
      ? `${displayIdentifier} · ${roleLabel}`
      : displayIdentifier
    : roleLabel || 'USER';

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={brandTarget} className="navbar-brand" onClick={closeMenu}>
          <svg className="navbar-mark" viewBox="0 0 32 32" aria-hidden="true">
            <circle cx="16" cy="16" r="15" fill="#0B0B0A" />
            <line x1="9" y1="23" x2="23" y2="9" stroke="#FF6600" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <span>SWIFTPARCEL</span>
        </Link>

        <button
          type="button"
          className="navbar-toggle"
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={14} aria-hidden="true" /> : <Menu size={14} aria-hidden="true" />}
          <span>{menuOpen ? 'Close' : 'Menu'}</span>
        </button>

        <nav
          aria-label="Main navigation"
          className={`navbar-menu ${menuOpen ? 'open' : ''}`}
        >
          {!token && (
            <Link
              to="/"
              className={`navbar-link ${location.pathname === '/' ? 'active' : ''}`}
              onClick={closeMenu}
            >
              <LogIn size={14} aria-hidden="true" />
              <span>Login</span>
            </Link>
          )}

          {token && <span className="navbar-user-chip">{userChipText}</span>}

          {token && role === 'customer' && (
            <>
              <Link
                to="/book"
                className={`navbar-link ${location.pathname === '/book' ? 'active' : ''}`}
                onClick={closeMenu}
              >
                <PackagePlus size={14} aria-hidden="true" />
                <span>Book Parcel</span>
              </Link>
              <Link
                to="/my-parcels"
                className={`navbar-link ${location.pathname === '/my-parcels' ? 'active' : ''}`}
                onClick={closeMenu}
              >
                <PackageSearch size={14} aria-hidden="true" />
                <span>My Parcels</span>
              </Link>
            </>
          )}

          {token && role === 'agent' && (
            <Link
              to="/agent"
              className={`navbar-link ${location.pathname === '/agent' ? 'active' : ''}`}
              onClick={closeMenu}
            >
              <ClipboardList size={14} aria-hidden="true" />
              <span>Agent Panel</span>
            </Link>
          )}

          {token && (
            <button
              type="button"
              className="btn-pill btn-secondary"
              onClick={handleLogout}
            >
              <LogOut size={14} aria-hidden="true" />
              <span>Logout</span>
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
