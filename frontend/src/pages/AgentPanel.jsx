import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Loader2, Power } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './AgentPanel.css';

const API_BASE = `${(import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '')}/api/v1`;

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

const STATUS_COLORS = {
  booked: { bg: '#D9CFA8', text: '#0B0B0A' },
  'in-transit': { bg: '#F2B01E', text: '#0B0B0A' },
  'out-for-delivery': { bg: '#FF6600', text: '#0B0B0A' },
  delivered: { bg: '#3E7B4F', text: '#FFF9E8' },
  cancelled: { bg: '#8A8578', text: '#0B0B0A' },
};

function getNextStatus(currentStatus) {
  const idx = FLOW.indexOf(currentStatus);
  if (idx === -1 || idx >= FLOW.length - 1) return null;
  return FLOW[idx + 1];
}

export default function AgentPanel() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [parcelsLoading, setParcelsLoading] = useState(true);
  const [parcelsError, setParcelsError] = useState('');
  const [updatingParcelId, setUpdatingParcelId] = useState('');

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [hubsError, setHubsError] = useState('');
  const [togglingHubId, setTogglingHubId] = useState('');

  useEffect(() => {
    if (role !== 'agent') return;

    let active = true;

    async function loadParcels() {
      setParcelsLoading(true);
      setParcelsError('');

      try {
        const res = await fetch(`${API_BASE}/parcels`, {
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
          throw new Error(data.message || 'Failed to load parcels.');
        }

        if (active) {
          setParcels(data.parcels || []);
        }
      } catch (err) {
        if (active) {
          setParcelsError(err.message || 'Failed to load parcels.');
        }
      } finally {
        if (active) {
          setParcelsLoading(false);
        }
      }
    }

    async function loadHubs() {
      setHubsLoading(true);
      setHubsError('');

      try {
        const res = await fetch(`${API_BASE}/hubs`);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Failed to load hubs.');
        }

        if (active) {
          setHubs(data.hubs || []);
        }
      } catch (err) {
        if (active) {
          setHubsError(err.message || 'Failed to load hubs.');
        }
      } finally {
        if (active) {
          setHubsLoading(false);
        }
      }
    }

    loadParcels();
    loadHubs();

    return () => {
      active = false;
    };
  }, [role, token, logout, navigate]);

  if (role !== 'agent') {
    return <Navigate to={role === 'customer' ? '/my-parcels' : '/'} replace />;
  }

  async function handleAdvanceStatus(parcel) {
    const nextStatus = getNextStatus(parcel.status);
    if (!nextStatus) return;

    setParcelsError('');
    setUpdatingParcelId(parcel._id);

    try {
      const res = await fetch(`${API_BASE}/parcels/${parcel._id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (res.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Could not update parcel status.');
      }

      setParcels((prev) =>
        prev.map((item) =>
          item._id === data.parcel._id
            ? { ...item, ...data.parcel, customerId: item.customerId, originHubId: item.originHubId }
            : item
        )
      );
    } catch (err) {
      setParcelsError(err.message || 'Could not update parcel status.');
    } finally {
      setUpdatingParcelId('');
    }
  }

  async function handleToggleHub(hub) {
    setHubsError('');
    setTogglingHubId(hub._id);

    try {
      const res = await fetch(`${API_BASE}/hubs/${hub._id}`, {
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
        throw new Error(data.message || 'Could not toggle hub status.');
      }

      setHubs((prev) => prev.map((item) => (item._id === data.hub._id ? data.hub : item)));
    } catch (err) {
      setHubsError(err.message || 'Could not toggle hub status.');
    } finally {
      setTogglingHubId('');
    }
  }

  return (
    <section className="agent-stack">
      <div>
        <h1>Agent Panel</h1>
        <p className="page-subtitle">Dispatch board for parcel progression and hub availability.</p>
      </div>

      {/* Section 1: Parcel Status Updates */}
      <div className="ticket-card">
        <div className="ticket-head-row">
          <span>DISPATCH BOARD / PARCEL STATUS UPDATES</span>
          <span>{parcels.length} TOTAL</span>
        </div>

        <div className="ticket-body">
          <h2 className="agent-section-head">Parcel Status Updates</h2>

          {parcelsError && (
            <div className="error-box" role="alert" style={{ marginBottom: '16px' }}>
              <span className="error-box-tag">
                <AlertCircle size={12} aria-hidden="true" />
                <span>ERROR</span>
              </span>
              <span className="error-box-msg">{parcelsError}</span>
            </div>
          )}

          {parcelsLoading ? (
            <div className="loading-box" role="status">
              <Loader2 size={24} className="spin-icon" aria-hidden="true" />
              <span className="mono-label">Loading parcels…</span>
            </div>
          ) : parcels.length === 0 ? (
            <p className="page-subtitle">No parcels found.</p>
          ) : (
            <div className="strip-list">
              {parcels.map((parcel) => {
                const isTerminal = parcel.status === 'delivered' || parcel.status === 'cancelled';
                const isUpdating = updatingParcelId === parcel._id;
                const badge = STATUS_COLORS[parcel.status] || STATUS_COLORS.booked;

                return (
                  <div key={parcel._id} className="ticket-strip">
                    <div className="strip-main">
                      <div className="strip-top">
                        <span className="strip-tracking">{parcel.trackingId}</span>
                        <span
                          className="status-stamp"
                          style={{ backgroundColor: badge.bg, color: badge.text }}
                        >
                          {parcel.status}
                        </span>
                      </div>
                      <div className="strip-meta">
                        Customer: <strong>{parcel.customerId?.name || 'Customer'}</strong> &middot; Destination:{' '}
                        <strong>{parcel.destinationCity}</strong>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="btn-pill btn-accent"
                      disabled={isTerminal || isUpdating}
                      onClick={() => handleAdvanceStatus(parcel)}
                    >
                      {isUpdating ? (
                        <Loader2 size={14} className="spin-icon" aria-hidden="true" />
                      ) : (
                        <ArrowRight size={14} aria-hidden="true" />
                      )}
                      <span>Move to next status</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Section 2: Hub Operations */}
      <div className="ticket-card">
        <div className="ticket-head-row">
          <span>NETWORK / HUB OPERATIONS</span>
          <span>{hubs.length} HUBS</span>
        </div>

        <div className="ticket-body">
          <h2 className="agent-section-head">Hub Operations</h2>

          {hubsError && (
            <div className="error-box" role="alert" style={{ marginBottom: '16px' }}>
              <span className="error-box-tag">
                <AlertCircle size={12} aria-hidden="true" />
                <span>ERROR</span>
              </span>
              <span className="error-box-msg">{hubsError}</span>
            </div>
          )}

          {hubsLoading ? (
            <div className="loading-box" role="status">
              <Loader2 size={24} className="spin-icon" aria-hidden="true" />
              <span className="mono-label">Loading hubs…</span>
            </div>
          ) : hubs.length === 0 ? (
            <p className="page-subtitle">No hubs configured.</p>
          ) : (
            <div className="hub-grid">
              {hubs.map((hub) => {
                const isToggling = togglingHubId === hub._id;
                return (
                  <div key={hub._id} className="ticket-strip">
                    <div className="strip-main">
                      <div className="strip-top">
                        <strong>{hub.name}</strong>
                        <span
                          className="status-stamp"
                          style={{
                            backgroundColor: hub.isOperational ? '#3E7B4F' : '#8A8578',
                            color: hub.isOperational ? '#FFF9E8' : '#0B0B0A',
                          }}
                        >
                          {hub.isOperational ? 'Operational' : 'Non-Operational'}
                        </span>
                      </div>
                      <span className="strip-meta">
                        {hub.city} &middot; {hub.pincode}
                      </span>
                    </div>

                    <button
                      type="button"
                      className="btn-pill btn-secondary"
                      disabled={isToggling}
                      onClick={() => handleToggleHub(hub)}
                    >
                      {isToggling ? (
                        <Loader2 size={14} className="spin-icon" aria-hidden="true" />
                      ) : (
                        <Power size={14} aria-hidden="true" />
                      )}
                      <span>{hub.isOperational ? 'Set Offline' : 'Set Operational'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
