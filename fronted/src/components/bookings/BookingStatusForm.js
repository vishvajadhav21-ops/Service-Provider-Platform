import { useState } from "react";
import { updateBookingStatusApi } from "../../api/bookingApi";

// Provider can move: PENDING → CONFIRMED → COMPLETED
// Based on backend: only provider can call PUT /api/bookings/:id/status
const TRANSITIONS = {
  PENDING  : ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["COMPLETED", "CANCELLED"],
};

const STATUS_META = {
  CONFIRMED: {
    label : "Confirm Booking",
    icon  : "✅",
    color : "#0284c7",
    bg    : "#e0f2fe",
    border: "#7dd3fc",
  },
  COMPLETED: {
    label : "Mark Completed",
    icon  : "🏁",
    color : "#16a34a",
    bg    : "#f0fdf4",
    border: "#86efac",
  },
  CANCELLED: {
    label : "Cancel Booking",
    icon  : "✕",
    color : "#dc2626",
    bg    : "#fff1f2",
    border: "#fca5a5",
  },
};

const BookingStatusForm = ({ booking, onStatusUpdated }) => {
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState("");
  const [success,    setSuccess]    = useState("");
  const [activeBtn,  setActiveBtn]  = useState(null);

  // Only show for PENDING or CONFIRMED bookings
  const allowedTransitions = TRANSITIONS[booking.status];
  if (!allowedTransitions) return null;

  const handleUpdate = async (newStatus) => {
    if (!window.confirm(`Are you sure you want to mark this booking as "${newStatus}"?`)) return;

    setLoading(true);
    setActiveBtn(newStatus);
    setError("");
    setSuccess("");

    try {
      const { data } = await updateBookingStatusApi(booking._id, newStatus);
      setSuccess(`Booking marked as ${newStatus} successfully!`);
      onStatusUpdated && onStatusUpdated(booking._id, newStatus, data.booking);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update status.");
    } finally {
      setLoading(false);
      setActiveBtn(null);
    }
  };

  return (
    <div style={s.wrap}>

      {/* Header */}
      <div style={s.header}>
        <span style={s.headerIcon}>🔄</span>
        <div>
          <p style={s.headerTitle}>Update Booking Status</p>
          <p style={s.headerSub}>
            Current status:{" "}
            <span style={{ ...s.currentStatus, ...getStatusStyle(booking.status) }}>
              {booking.status}
            </span>
          </p>
        </div>
      </div>

      {/* Divider */}
      <div style={s.divider} />

      {/* Booking summary */}
      <div style={s.summary}>
        <p style={s.summaryItem}>
          <span style={s.summaryLabel}>Service</span>
          <span style={s.summaryValue}>{booking.service?.title}</span>
        </p>
        <p style={s.summaryItem}>
          <span style={s.summaryLabel}>Customer</span>
          <span style={s.summaryValue}>{booking.customer?.name}</span>
        </p>
        <p style={s.summaryItem}>
          <span style={s.summaryLabel}>Date</span>
          <span style={s.summaryValue}>
            {new Date(booking.bookingDate).toLocaleDateString("en-IN", {
              day: "numeric", month: "short", year: "numeric",
            })}
          </span>
        </p>
        <p style={s.summaryItem}>
          <span style={s.summaryLabel}>Time</span>
          <span style={s.summaryValue}>{booking.timeSlot}</span>
        </p>
      </div>

      <div style={s.divider} />

      {/* Action Buttons */}
      <p style={s.actionLabel}>Choose next status:</p>
      <div style={s.btnRow}>
        {allowedTransitions.map((status) => {
          const meta      = STATUS_META[status];
          const isLoading = loading && activeBtn === status;
          return (
            <button
              key={status}
              onClick={() => handleUpdate(status)}
              disabled={loading}
              style={{
                ...s.actionBtn,
                color     : meta.color,
                background: meta.bg,
                border    : `1.5px solid ${meta.border}`,
                opacity   : loading && activeBtn !== status ? 0.5 : 1,
                cursor    : loading ? "not-allowed" : "pointer",
              }}
            >
              {isLoading ? (
                <span style={s.spinner} />
              ) : (
                <>
                  <span>{meta.icon}</span>
                  <span>{meta.label}</span>
                </>
              )}
            </button>
          );
        })}
      </div>

      {/* Feedback */}
      {error   && <p style={s.errorText}>⚠ {error}</p>}
      {success && <p style={s.successText}>{success}</p>}

    </div>
  );
};

// ── Helpers ──
const getStatusStyle = (status) => {
  const map = {
    PENDING  : { color: "#f59e0b", background: "#fffbeb" },
    CONFIRMED: { color: "#0284c7", background: "#e0f2fe" },
    COMPLETED: { color: "#16a34a", background: "#f0fdf4" },
    CANCELLED: { color: "#dc2626", background: "#fff1f2" },
  };
  return map[status] || {};
};

// ── Styles ──
const s = {
  wrap: {
    background  : "#ffffff",
    borderRadius: "16px",
    border      : "1px solid #e8eef8",
    padding     : "24px",
    boxShadow   : "0 2px 16px rgba(15,76,117,0.07)",
    fontFamily  : "'DM Sans', sans-serif",
  },

  // Header
  header: {
    display   : "flex",
    alignItems: "flex-start",
    gap       : "12px",
  },
  headerIcon: {
    fontSize  : "1.5rem",
    flexShrink: 0,
    marginTop : "2px",
  },
  headerTitle: {
    fontFamily: "'Syne', sans-serif",
    fontSize  : "1rem",
    fontWeight: 700,
    color     : "#0a0f1e",
    margin    : "0 0 4px",
  },
  headerSub: {
    fontSize: "0.85rem",
    color   : "#6b7280",
    margin  : 0,
    display : "flex",
    gap     : "6px",
    alignItems: "center",
  },
  currentStatus: {
    fontSize    : "0.78rem",
    fontWeight  : 700,
    padding     : "2px 10px",
    borderRadius: "99px",
    textTransform: "uppercase",
    letterSpacing: "0.04em",
  },

  divider: {
    height    : "1px",
    background: "#f1f5f9",
    margin    : "18px 0",
  },

  // Summary
  summary: {
    display            : "grid",
    gridTemplateColumns: "1fr 1fr",
    gap                : "10px",
  },
  summaryItem: {
    display      : "flex",
    flexDirection: "column",
    gap          : "3px",
    margin       : 0,
  },
  summaryLabel: {
    fontSize     : "0.72rem",
    color        : "#9ca3af",
    fontWeight   : 500,
    textTransform: "uppercase",
    letterSpacing: "0.04em",
  },
  summaryValue: {
    fontSize  : "0.9rem",
    color     : "#111827",
    fontWeight: 600,
  },

  // Action
  actionLabel: {
    fontSize  : "0.82rem",
    color     : "#6b7280",
    fontWeight: 500,
    margin    : "0 0 12px",
  },
  btnRow: {
    display : "flex",
    gap     : "12px",
    flexWrap: "wrap",
  },
  actionBtn: {
    display     : "flex",
    alignItems  : "center",
    gap         : "8px",
    padding     : "10px 20px",
    borderRadius: "10px",
    fontSize    : "0.9rem",
    fontWeight  : 600,
    cursor      : "pointer",
    fontFamily  : "'DM Sans', sans-serif",
    transition  : "all 0.2s",
    minWidth    : "160px",
    justifyContent: "center",
    minHeight   : "42px",
  },

  spinner: {
    width       : "16px",
    height      : "16px",
    border      : "2px solid rgba(0,0,0,0.15)",
    borderTop   : "2px solid currentColor",
    borderRadius: "50%",
    animation   : "spin 0.7s linear infinite",
    display     : "inline-block",
  },

  errorText: {
    color     : "#be123c",
    fontSize  : "0.85rem",
    marginTop : "14px",
    fontWeight: 500,
  },
  successText: {
    color     : "#16a34a",
    fontSize  : "0.85rem",
    marginTop : "14px",
    fontWeight: 500,
  },
};

export default BookingStatusForm;