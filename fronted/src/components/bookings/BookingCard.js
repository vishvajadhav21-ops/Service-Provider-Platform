import { useState } from "react";
import { cancelBookingApi } from "../../api/bookingApi";
import { useAuth } from "../../hooks/useAuth";

const STATUS_CONFIG = {
  PENDING  : { color: "#f59e0b", bg: "#fffbeb", border: "#fde68a", label: "Pending"   },
  CONFIRMED: { color: "#0284c7", bg: "#e0f2fe", border: "#bae6fd", label: "Confirmed" },
  COMPLETED: { color: "#16a34a", bg: "#f0fdf4", border: "#bbf7d0", label: "Completed" },
  CANCELLED: { color: "#dc2626", bg: "#fff1f2", border: "#fecdd3", label: "Cancelled" },
};

const BookingCard = ({ booking, onStatusChange }) => {
  const { isCustomer, isProvider } = useAuth();
  const [cancelling, setCancelling] = useState(false);
  const [error,      setError]      = useState("");

  const status = STATUS_CONFIG[booking.status] || STATUS_CONFIG.PENDING;

  const handleCancel = async () => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) return;
    setCancelling(true);
    setError("");
    try {
      await cancelBookingApi(booking._id);
      onStatusChange && onStatusChange(booking._id, "CANCELLED");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to cancel booking.");
    } finally {
      setCancelling(false);
    }
  };

  const formatDate = (dateStr) =>
    new Date(dateStr).toLocaleDateString("en-IN", {
      day  : "numeric",
      month: "long",
      year : "numeric",
    });

  return (
    <div style={s.card}>

      {/* ── Top Row: Service title + Status badge ── */}
      <div style={s.cardTop}>
        <div style={s.serviceInfo}>
          <span style={s.categoryTag}>
            {getCategoryIcon(booking.service?.category)} {booking.service?.category}
          </span>
          <h3 style={s.serviceTitle}>{booking.service?.title}</h3>
        </div>
        <span
          style={{
            ...s.statusBadge,
            color      : status.color,
            background : status.bg,
            border     : `1px solid ${status.border}`,
          }}
        >
          {status.label}
        </span>
      </div>

      {/* ── Divider ── */}
      <div style={s.divider} />

      {/* ── Details Grid ── */}
      <div style={s.detailGrid}>
        <DetailItem icon="📅" label="Date"      value={formatDate(booking.bookingDate)} />
        <DetailItem icon="🕐" label="Time Slot" value={booking.timeSlot} />
        <DetailItem icon="💰" label="Total"     value={`₹${booking.totalPrice}/hr`} />

        {/* Show customer info to provider / admin */}
        {(isProvider || !isCustomer) && (
          <DetailItem
            icon="👤"
            label="Customer"
            value={booking.customer?.name}
            sub={booking.customer?.email}
          />
        )}

        {/* Show provider info to customer */}
        {isCustomer && (
          <DetailItem
            icon="🔧"
            label="Provider"
            value={booking.provider?.name}
            sub={booking.provider?.email}
          />
        )}
      </div>

      {/* ── Error ── */}
      {error && <p style={s.errorText}>{error}</p>}

      {/* ── Actions ── */}
      <div style={s.actions}>

        {/* Customer can cancel PENDING or CONFIRMED bookings */}
        {isCustomer &&
          ["PENDING", "CONFIRMED"].includes(booking.status) && (
            <button
              style={cancelling ? { ...s.cancelBtn, ...s.disabledBtn } : s.cancelBtn}
              onClick={handleCancel}
              disabled={cancelling}
            >
              {cancelling ? "Cancelling..." : "✕ Cancel Booking"}
            </button>
          )}

        {/* Provider sees update status via BookingStatusForm (passed as children) */}
        {isProvider && booking.status === "PENDING" && (
          <span style={s.providerHint}>
            💡 Use the status form below to confirm or complete
          </span>
        )}

        {booking.status === "COMPLETED" && (
          <span style={s.completedTag}>✅ Service Completed</span>
        )}

        {booking.status === "CANCELLED" && (
          <span style={s.cancelledTag}>✕ Booking Cancelled</span>
        )}
      </div>

    </div>
  );
};

// ── Small helper sub-component ──
const DetailItem = ({ icon, label, value, sub }) => (
  <div style={s.detailItem}>
    <span style={s.detailIcon}>{icon}</span>
    <div>
      <p style={s.detailLabel}>{label}</p>
      <p style={s.detailValue}>{value || "—"}</p>
      {sub && <p style={s.detailSub}>{sub}</p>}
    </div>
  </div>
);

// ── Category icons ──
const getCategoryIcon = (category) => {
  const icons = {
    ELECTRICIAN: "⚡",
    PLUMBER    : "🔧",
    TUTOR      : "📚",
    CLEANER    : "🧹",
  };
  return icons[category] || "🛠";
};

// ── Styles ──
const s = {
  card: {
    background  : "#ffffff",
    borderRadius: "16px",
    border      : "1px solid #e8eef8",
    padding     : "24px",
    boxShadow   : "0 2px 16px rgba(15,76,117,0.07)",
    fontFamily  : "'DM Sans', sans-serif",
    transition  : "box-shadow 0.2s",
  },

  // Top
  cardTop: {
    display       : "flex",
    justifyContent: "space-between",
    alignItems    : "flex-start",
    gap           : "12px",
  },
  serviceInfo: {
    display      : "flex",
    flexDirection: "column",
    gap          : "6px",
  },
  categoryTag: {
    fontSize    : "0.75rem",
    fontWeight  : 600,
    color       : "#0f4c75",
    background  : "#e0f2fe",
    border      : "1px solid #bae6fd",
    borderRadius: "99px",
    padding     : "3px 10px",
    width       : "fit-content",
    letterSpacing: "0.04em",
    textTransform: "uppercase",
  },
  serviceTitle: {
    fontFamily: "'Syne', sans-serif",
    fontSize  : "1.1rem",
    fontWeight: 700,
    color     : "#0a0f1e",
    margin    : 0,
  },
  statusBadge: {
    fontSize    : "0.78rem",
    fontWeight  : 700,
    borderRadius: "99px",
    padding     : "5px 14px",
    whiteSpace  : "nowrap",
    letterSpacing: "0.04em",
    textTransform: "uppercase",
    flexShrink  : 0,
  },

  divider: {
    height    : "1px",
    background: "#f1f5f9",
    margin    : "18px 0",
  },

  // Detail grid
  detailGrid: {
    display            : "grid",
    gridTemplateColumns: "1fr 1fr",
    gap                : "16px",
    marginBottom       : "18px",
  },
  detailItem: {
    display   : "flex",
    alignItems: "flex-start",
    gap       : "10px",
  },
  detailIcon: {
    fontSize  : "1.1rem",
    marginTop : "2px",
    flexShrink: 0,
  },
  detailLabel: {
    fontSize  : "0.75rem",
    color     : "#9ca3af",
    margin    : "0 0 2px",
    fontWeight: 500,
    textTransform: "uppercase",
    letterSpacing: "0.04em",
  },
  detailValue: {
    fontSize  : "0.9rem",
    color     : "#111827",
    fontWeight: 600,
    margin    : 0,
  },
  detailSub: {
    fontSize: "0.78rem",
    color   : "#6b7280",
    margin  : "2px 0 0",
  },

  // Actions
  actions: {
    display   : "flex",
    alignItems: "center",
    gap       : "12px",
    flexWrap  : "wrap",
  },
  cancelBtn: {
    padding     : "9px 18px",
    background  : "#fff1f2",
    color       : "#be123c",
    border      : "1px solid #fecdd3",
    borderRadius: "8px",
    fontSize    : "0.875rem",
    fontWeight  : 600,
    cursor      : "pointer",
    fontFamily  : "'DM Sans', sans-serif",
    transition  : "all 0.2s",
  },
  disabledBtn: {
    opacity: 0.6,
    cursor : "not-allowed",
  },
  providerHint: {
    fontSize: "0.82rem",
    color   : "#6b7280",
  },
  completedTag: {
    fontSize  : "0.85rem",
    color     : "#16a34a",
    fontWeight: 600,
  },
  cancelledTag: {
    fontSize  : "0.85rem",
    color     : "#dc2626",
    fontWeight: 600,
  },
  errorText: {
    color     : "#be123c",
    fontSize  : "0.85rem",
    marginBottom: "10px",
  },
};

export default BookingCard;