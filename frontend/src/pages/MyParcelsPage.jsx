import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Loader2, Package } from 'lucide-react';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';
import './MyParcelsPage.css';

const API_BASE = `${(import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '')}/api/v1`;

const STATUS_OPTIONS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    async function fetchMyParcels() {
      setLoading(true);
      setError('');

      try {
        const res = await fetch(`${API_BASE}/parcels/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }

        if (!res.ok) {
          throw new Error('Request failed');
        }

        const data = await res.json();
        if (active) {
          setParcels(data.parcels || []);
        }
      } catch {
        if (active) {
          setError('Unable to load your parcels. Please try again.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchMyParcels();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  async function handleCancel(trackingId) {
    setActionError('');
    const target = parcels.find((p) => p.trackingId === trackingId);
    if (!target) return;

    try {
      const res = await fetch(`${API_BASE}/parcels/${target._id}/cancel`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Could not cancel parcel');
      }

      setParcels((prev) =>
        prev.map((item) => (item._id === data.parcel._id ? { ...item, ...data.parcel } : item))
      );
    } catch (err) {
      setActionError(err.message || 'Unable to cancel parcel.');
    }
  }

  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <section>
      <div className="my-parcels-head">
        <div>
          <h1>My Parcels</h1>
          <p className="page-subtitle">Track active bookings and delivery statuses.</p>
        </div>

        <div className="filter-wrap">
          <label className="field-label" htmlFor="status-filter">
            Filter
          </label>
          <select
            id="status-filter"
            className="field-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {actionError && (
        <div className="error-box" role="alert" style={{ marginBottom: '18px' }}>
          <span className="error-box-tag">
            <AlertCircle size={12} aria-hidden="true" />
            <span>ERROR</span>
          </span>
          <span className="error-box-msg">{actionError}</span>
        </div>
      )}

      {loading ? (
        <div className="loading-box" role="status" aria-live="polite">
          <Loader2 size={26} className="spin-icon" aria-hidden="true" />
          <span className="mono-label">Loading your parcels…</span>
        </div>
      ) : error ? (
        <div className="error-box" role="alert">
          <span className="error-box-tag">
            <AlertCircle size={12} aria-hidden="true" />
            <span>ERROR</span>
          </span>
          <span className="error-box-msg">{error}</span>
        </div>
      ) : filteredParcels.length === 0 ? (
        <div className="ticket-card empty-ticket">
          <Package size={28} aria-hidden="true" />
          <p style={{ margin: 0, fontWeight: 700 }}>No parcels to show</p>
        </div>
      ) : (
        <div className="parcels-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}
