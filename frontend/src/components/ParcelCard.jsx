import { MapPin, Truck, Zap } from 'lucide-react';
import './ParcelCard.css';

const STATUS_COLORS = {
  booked: { bg: '#D9CFA8', text: '#0B0B0A', label: 'Booked' },
  'in-transit': { bg: '#F2B01E', text: '#0B0B0A', label: 'In Transit' },
  'out-for-delivery': { bg: '#FF6600', text: '#0B0B0A', label: 'Out for Delivery' },
  delivered: { bg: '#3E7B4F', text: '#FFF9E8', label: 'Delivered' },
  cancelled: { bg: '#8A8578', text: '#0B0B0A', label: 'Cancelled' },
};

const ROUTE_STOPS = [
  { key: 'booked', label: 'Booked' },
  { key: 'in-transit', label: 'In Transit' },
  { key: 'out-for-delivery', label: 'Out for Delivery' },
  { key: 'delivered', label: 'Delivered' },
];

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const statusStyle = STATUS_COLORS[status] || STATUS_COLORS.booked;
  const isCancelled = status === 'cancelled';
  const activeIndex = isCancelled
    ? -1
    : ROUTE_STOPS.findIndex((stop) => stop.key === status);

  return (
    <article className="parcel-ticket">
      <div className="parcel-ticket-head">
        <div className="parcel-id-wrap">
          <span className="parcel-id-label">TRACKING NO.</span>
          <span className="parcel-id-value">{trackingId}</span>
        </div>

        <div className="parcel-badges">
          <span
            className="status-stamp"
            style={{ backgroundColor: statusStyle.bg, color: statusStyle.text }}
          >
            {statusStyle.label}
          </span>
          {serviceType === 'express' && (
            <span className="express-chip">
              <Zap size={10} aria-hidden="true" />
              <span>EXPRESS</span>
            </span>
          )}
        </div>
      </div>

      <div className="parcel-notch-divider" aria-hidden="true" />

      <div className="parcel-ticket-body">
        <div className="parcel-rows">
          <div className="parcel-row">
            <span className="parcel-row-label">Destination</span>
            <span className="parcel-row-value">{destinationCity}</span>
          </div>
          <div className="parcel-row">
            <span className="parcel-row-label">Weight</span>
            <span className="parcel-row-value">{weightKg} kg</span>
          </div>
          <div className="parcel-row">
            <span className="parcel-row-label">Service</span>
            <span className="parcel-row-value">{serviceType}</span>
          </div>
          <div className="parcel-row">
            <span className="parcel-row-label">Charge</span>
            <span className="parcel-row-value">&#8377;{charge}</span>
          </div>
        </div>

        <div className="route-progress" aria-label="Delivery route progress">
          {isCancelled && (
            <div className="parcel-cancelled-banner">
              <span className="parcel-stage-note">Route halted</span>
              <span
                className="status-stamp"
                style={{
                  backgroundColor: STATUS_COLORS.cancelled.bg,
                  color: STATUS_COLORS.cancelled.text,
                }}
              >
                CANCELLED
              </span>
            </div>
          )}

          <div className="route-stops">
            {ROUTE_STOPS.map((stop, idx) => {
              const reached = !isCancelled && activeIndex >= idx;
              const isCurrent = !isCancelled && activeIndex === idx;

              return (
                <div key={stop.key} className="route-stop">
                  <div className="route-bar-wrap">
                    <div
                      className={`route-bar ${
                        isCancelled ? 'muted' : reached ? 'filled' : ''
                      }`}
                    />
                    {isCurrent && (
                      <span className="route-pin" aria-hidden="true">
                        {stop.key === 'delivered' ? (
                          <MapPin size={10} />
                        ) : (
                          <Truck size={10} />
                        )}
                      </span>
                    )}
                  </div>
                  <span className={`route-stop-label ${reached ? 'active' : ''}`}>
                    {stop.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="parcel-ticket-footer">
        {status === 'booked' ? (
          <button
            type="button"
            className="btn-pill btn-secondary btn-full"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        ) : (
          <span className="parcel-stage-note">
            {isCancelled ? 'Shipment cancelled' : `Stage: ${statusStyle.label}`}
          </span>
        )}
      </div>
    </article>
  );
}
