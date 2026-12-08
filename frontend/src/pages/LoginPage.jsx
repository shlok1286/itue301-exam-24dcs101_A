import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Loader2, LogOut, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './LoginPage.css';

const API_BASE = `${(import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '')}/api/v1`;

export default function LoginPage() {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { customer, token, role, login, logout } = useAuth();
  const navigate = useNavigate();

  function switchMode(nextMode) {
    setMode(nextMode);
    setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (mode === 'register') {
        const regRes = await fetch(`${API_BASE}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, phone, password }),
        });
        const regData = await regRes.json();
        if (!regRes.ok) {
          throw new Error(regData.message || 'Registration failed');
        }
      }

      const loginRes = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const loginData = await loginRes.json();

      if (!loginRes.ok) {
        throw new Error(loginData.message || 'Login failed');
      }

      login(loginData.customer, loginData.token);
      const userRole = loginData.customer?.role || 'customer';

      if (userRole === 'agent') {
        navigate('/agent');
      } else if (userRole === 'admin') {
        navigate('/');
      } else {
        navigate('/my-parcels');
      }
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (token && role === 'admin') {
    const adminDisplayName = customer?.name || customer?.email || role;
    return (
      <section className="login-wrap">
        <div className="ticket-card ticket-perforated-bottom">
          <div className="ticket-head-row">
            <span>SWIFTPARCEL / SIGN IN</span>
            <span>ADMIN</span>
          </div>
          <div className="ticket-body">
            <div className="admin-notice-icon" aria-hidden="true">
              <ShieldAlert size={20} />
            </div>
            <h1>Signed in as {adminDisplayName}</h1>
            <p className="page-subtitle">
              Admin accounts have no dashboard in this project. Please use a customer or agent account.
            </p>
            <div className="admin-notice-actions">
              <button type="button" className="btn-pill btn-primary btn-full" onClick={logout}>
                <LogOut size={14} aria-hidden="true" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="login-wrap">
      <div className="ticket-card ticket-perforated-bottom">
        <div className="ticket-head-row">
          <span>SWIFTPARCEL / SIGN IN</span>
          <span>{mode === 'login' ? 'AUTH-01' : 'REG-01'}</span>
        </div>

        <div className="ticket-body">
          <h1 className="login-heading">{mode === 'login' ? 'Courier Dispatch' : 'Open Account'}</h1>
          <p className="page-subtitle">
            {mode === 'login'
              ? 'Sign in to book parcels and track active dispatches.'
              : 'Register a customer account to book shipments.'}
          </p>

          <div className="login-toggle" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`login-tab ${mode === 'login' ? 'active' : ''}`}
              onClick={() => switchMode('login')}
            >
              Login
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={`login-tab ${mode === 'register' ? 'active' : ''}`}
              onClick={() => switchMode('register')}
            >
              Register
            </button>
          </div>

          <form className="login-form" onSubmit={handleSubmit}>
            {mode === 'register' && (
              <>
                <div className="field-group">
                  <label className="field-label" htmlFor="auth-name">
                    Full Name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    className="field-input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="Enter your name"
                  />
                </div>

                <div className="field-group">
                  <label className="field-label" htmlFor="auth-phone">
                    Phone Number
                  </label>
                  <input
                    id="auth-phone"
                    type="tel"
                    className="field-input"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 9876543210"
                  />
                </div>
              </>
            )}

            <div className="field-group">
              <label className="field-label" htmlFor="auth-email">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                className="field-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="auth-password">
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                className="field-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Enter password"
              />
            </div>

            {error && (
              <div className="error-box" role="alert">
                <span className="error-box-tag">
                  <AlertCircle size={12} aria-hidden="true" />
                  <span>ERROR</span>
                </span>
                <span className="error-box-msg">{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="btn-pill btn-primary btn-full"
              disabled={submitting}
            >
              {submitting && <Loader2 size={14} className="spin-icon" aria-hidden="true" />}
              <span>
                {submitting
                  ? mode === 'login'
                    ? 'Signing in…'
                    : 'Creating account…'
                  : mode === 'login'
                  ? 'Login'
                  : 'Register'}
              </span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
