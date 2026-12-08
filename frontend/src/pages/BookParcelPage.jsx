import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './BookParcelPage.css';

const API_BASE = `${(import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '')}/api/v1`;

export default function BookParcelPage() {
  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');

  const [hubsLoading, setHubsLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedTrackingId, setBookedTrackingId] = useState('');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    async function fetchHubs() {
      try {
        const res = await fetch(`${API_BASE}/hubs`);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Failed to load hubs');
        }
        if (active) {
          const list = data.hubs || [];
          setHubs(list);
          const firstOperational = list.find((h) => h.isOperational);
          if (firstOperational) {
            setOriginHubId(firstOperational._id);
          }
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load origin hubs.');
        }
      } finally {
        if (active) {
          setHubsLoading(false);
        }
      }
    }

    fetchHubs();
    return () => {
      active = false;
    };
  }, []);

  // Derived during render from weightKg and serviceType (no separate state)
  const numericWeight = Number(weightKg);
  const validWeight = Number.isFinite(numericWeight) && numericWeight > 0 ? numericWeight : 0;
  const baseFare = validWeight > 0 ? 50 : 0;
  const weightFare = validWeight > 0 ? Math.round(20 * validWeight) : 0;
  const estimate =
    validWeight > 0
      ? Math.round((50 + 20 * validWeight) * (serviceType === 'express' ? 1.5 : 1))
      : 0;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBookedTrackingId('');
    setSubmitting(true);

    try {
      const res = await fetch(`${API_BASE}/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: Number(weightKg),
          serviceType,
        }),
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Could not book parcel');
      }

      setBookedTrackingId(data.parcel.trackingId);
      setDestinationCity('');
      setWeightKg('1');
      setServiceType('standard');
    } catch (err) {
      setError(err.message || 'Failed to book parcel.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section>
      <div className="book-header">
        <h1>Book a Parcel</h1>
        <p className="page-subtitle">Issue a dispatch ticket from an operational origin hub.</p>
      </div>

      <div className="book-grid">
        {/* Left: Form Ticket */}
        <div className="ticket-card">
          <div className="ticket-head-row">
            <span>DISPATCH FORM</span>
            <span>NEW PARCEL</span>
          </div>

          <div className="ticket-body">
            <form className="book-form" onSubmit={handleSubmit}>
              <div className="field-group">
                <label className="field-label" htmlFor="origin-hub">
                  Origin Hub
                </label>
                <select
                  id="origin-hub"
                  className="field-select"
                  value={originHubId}
                  onChange={(e) => setOriginHubId(e.target.value)}
                  disabled={hubsLoading || hubs.length === 0}
                  required
                >
                  {hubsLoading ? (
                    <option value="">Loading hubs…</option>
                  ) : hubs.length === 0 ? (
                    <option value="">No hubs available</option>
                  ) : (
                    hubs.map((hub) => (
                      <option key={hub._id} value={hub._id} disabled={!hub.isOperational}>
                        {hub.name} — {hub.city} ({hub.pincode})
                        {!hub.isOperational ? ' [Closed]' : ''}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="destination-city">
                  Destination City
                </label>
                <input
                  id="destination-city"
                  type="text"
                  className="field-input"
                  value={destinationCity}
                  onChange={(e) => setDestinationCity(e.target.value)}
                  required
                  placeholder="e.g. Mumbai"
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="parcel-weight">
                  Weight (kg)
                </label>
                <input
                  id="parcel-weight"
                  type="number"
                  className="field-input"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  min="0.1"
                  max="30"
                  step="0.1"
                  required
                />
                <span className="field-hint">Allowed weight: 0.1 kg to 30 kg</span>
              </div>

              <div className="field-group">
                <span className="field-label">Service Type</span>
                <div className="service-options">
                  <label
                    htmlFor="service-standard"
                    className={`service-choice ${serviceType === 'standard' ? 'selected' : ''}`}
                  >
                    <input
                      id="service-standard"
                      type="radio"
                      name="serviceType"
                      value="standard"
                      checked={serviceType === 'standard'}
                      onChange={(e) => setServiceType(e.target.value)}
                    />
                    <span>Standard</span>
                  </label>

                  <label
                    htmlFor="service-express"
                    className={`service-choice ${serviceType === 'express' ? 'selected' : ''}`}
                  >
                    <input
                      id="service-express"
                      type="radio"
                      name="serviceType"
                      value="express"
                      checked={serviceType === 'express'}
                      onChange={(e) => setServiceType(e.target.value)}
                    />
                    <span>Express (x1.5)</span>
                  </label>
                </div>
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
                disabled={submitting || hubsLoading || !originHubId}
              >
                {submitting && <Loader2 size={14} className="spin-icon" aria-hidden="true" />}
                <span>{submitting ? 'Booking Parcel…' : 'Confirm Booking'}</span>
              </button>
            </form>

            {bookedTrackingId && (
              <div className="confirmation-wrap">
                <div className="success-ticket" role="status">
                  <span className="mono-label" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <CheckCircle2 size={14} aria-hidden="true" />
                    <span>TICKET ISSUED</span>
                  </span>
                  <span>Parcel booked successfully!</span>
                  <span className="confirmation-tracking">{bookedTrackingId}</span>
                  <Link to="/my-parcels" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <span>Go to My Parcels</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Sticky Receipt Card */}
        <aside className="ticket-card ticket-perforated-bottom receipt-sticky">
          <div className="ticket-head-row">
            <span>RECEIPT</span>
            <span>FARE CALC</span>
          </div>

          <div className="ticket-body">
            <div className="receipt-lines">
              <div className="receipt-line">
                <span>Base fare</span>
                <span>&#8377;{baseFare}</span>
              </div>
              <div className="receipt-line">
                <span>Weight &#8377;20 &times; {validWeight} kg</span>
                <span>&#8377;{weightFare}</span>
              </div>
              {serviceType === 'express' && (
                <div className="receipt-line">
                  <span>Express multiplier</span>
                  <span>&times;1.5</span>
                </div>
              )}
            </div>

            <hr className="ticket-divider" />

            <div className="receipt-total-block" aria-live="polite">
              <span className="receipt-total-label">Estimated charge: &#8377;{estimate}</span>
              <span className="receipt-total-amount">&#8377;{estimate}</span>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
