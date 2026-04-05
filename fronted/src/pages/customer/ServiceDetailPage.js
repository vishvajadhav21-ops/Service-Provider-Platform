import { useState, useEffect } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { getAllServicesApi } from "../../api/serviceApi";
import { createBookingApi } from "../../api/bookingApi";
import { useAuth } from "../../hooks/useAuth";
import StatusBadge from "../../components/common/StatusBadge";
import Loader from "../../components/common/Loader";

const CATEGORY_CONFIG = {
  ELECTRICIAN: { icon: "⚡", color: "#f59e0b", bg: "#fffbeb", border: "#fde68a" },
  PLUMBER: { icon: "🔧", color: "#0284c7", bg: "#e0f2fe", border: "#bae6fd" },
  TUTOR: { icon: "📚", color: "#7c3aed", bg: "#f5f3ff", border: "#ddd6fe" },
  CLEANER: { icon: "🧹", color: "#16a34a", bg: "#f0fdf4", border: "#bbf7d0" },
};

// Pre-built time slots
const TIME_SLOTS = [
  "08:00 AM - 09:00 AM",
  "09:00 AM - 10:00 AM",
  "10:00 AM - 11:00 AM",
  "11:00 AM - 12:00 PM",
  "12:00 PM - 01:00 PM",
  "02:00 PM - 03:00 PM",
  "03:00 PM - 04:00 PM",
  "04:00 PM - 05:00 PM",
  "05:00 PM - 06:00 PM",
  "06:00 PM - 07:00 PM",
];

const ServiceDetailPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Service might be passed via navigate state (from HomePage)
  // or needs to be fetched
  const [service, setService] = useState(location.state?.service || null);
  const [loading, setLoading] = useState(!service);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [booking, setBooking] = useState(false);

  // Booking form state
  const [bookingDate, setBookingDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("");

  // Fetch service if not passed via state
  useEffect(() => {
    if (!service) {
      const fetchService = async () => {
        setLoading(true);
        try {
          const { data } = await getAllServicesApi();
          const found = data.find((s) => s._id === id);
          if (!found) {
            setError("Service not found.");
          } else {
            setService(found);
          }
        } catch {
          setError("Failed to load service details.");
        } finally {
          setLoading(false);
        }
      };
      fetchService();
    }
  }, [id, service]);

  const category = CATEGORY_CONFIG[service?.category] || {
    icon: "🛠", color: "#6b7280", bg: "#f9fafb", border: "#e5e7eb",
  };

  // Min date = today
  const today = new Date().toISOString().split("T")[0];

  const handleBooking = async (e) => {
    e.preventDefault();
    if (!bookingDate) { setError("Please select a date."); return; }
    if (!timeSlot) { setError("Please select a time slot."); return; }

    setBooking(true);
    setError("");
    setSuccess("");

    try {
      await createBookingApi({
        serviceId: service._id,
        bookingDate,
        timeSlot,
      });
      setSuccess(
        "🎉 Booking confirmed! Check your bookings for details."
      );
      setBookingDate("");
      setTimeSlot("");
      // Redirect to bookings after 2s
      setTimeout(() => navigate("/my-bookings"), 2000);
    } catch (err) {
      setError(
        err.response?.data?.message || "Booking failed. Please try again."
      );
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <Loader />;

  if (error && !service) {
    return (
      <div style={s.errorPage}>
        <span style={s.errorPageIcon}>😕</span>
        <p style={s.errorPageTitle}>Something went wrong</p>
        <p style={s.errorPageText}>{error}</p>
        <button style={s.backBtn} onClick={() => navigate("/home")}>
          ← Back to Services
        </button>
      </div>
    );
  }

  return (
    <div style={s.page}>

      {/* ── Top bar ── */}
      <div style={s.topBar}>
        <div style={s.topBarInner}>
          <button style={s.backLink} onClick={() => navigate("/home")}>
            ← Back to Services
          </button>
          <StatusBadge
            status={service.isActive}
            type="active"
            size="sm"
          />
        </div>
      </div>

      <div style={s.inner}>
        <div style={s.layout}>

          {/* ════════════════════════════
              LEFT — Service Info
          ════════════════════════════ */}
          <div style={s.leftCol}>

            {/* Category accent header */}
            <div style={{
              ...s.categoryHeader,
              background: `linear-gradient(135deg, ${category.color}22, ${category.color}08)`,
              border: `1.5px solid ${category.border}`,
            }}>
              <div style={{
                ...s.categoryIconWrap,
                background: category.color,
              }}>
                <span style={s.categoryIcon}>{category.icon}</span>
              </div>
              <div>
                <span style={{
                  ...s.categoryBadge,
                  color: category.color,
                  background: category.bg,
                  border: `1px solid ${category.border}`,
                }}>
                  {service.category}
                </span>
                <h1 style={s.serviceTitle}>{service.title}</h1>
              </div>
            </div>

            {/* Price card */}
            <div style={s.priceCard}>
              <div style={s.priceLeft}>
                <span style={s.priceAmount}>₹{service.pricePerHour}</span>
                <span style={s.priceLabel}>per hour</span>
              </div>
              <div style={s.priceDivider} />
              <div style={s.priceRight}>
                <p style={s.priceNote}>💡 Pay only for time spent</p>
                <p style={s.priceNote}>✅ No hidden charges</p>
              </div>
            </div>

            {/* Description */}
            {service.description && (
              <div style={s.descCard}>
                <h2 style={s.descTitle}>About this Service</h2>
                <p style={s.descText}>{service.description}</p>
              </div>
            )}

            {/* Provider info */}
            <div style={s.providerCard}>
              <h2 style={s.providerCardTitle}>Your Service Provider</h2>
              <div style={s.providerRow}>
                <div style={s.providerAvatar}>
                  {service.provider?.name?.charAt(0).toUpperCase()}
                </div>
                <div style={s.providerInfo}>
                  <p style={s.providerName}>{service.provider?.name}</p>
                  <p style={s.providerEmail}>{service.provider?.email}</p>
                  {service.provider?.place && (
                    <p style={s.providerEmail}>📍 {service.provider.place}</p>
                  )}
                  {service.provider?.phone && (
                    <p style={s.providerPhone}>📞 {service.provider.phone}</p>
                  )}
                  <span style={s.providerBadge}>
                    🔧 Verified Provider
                  </span>
                </div>
              </div>
            </div>

            {/* Service highlights */}
            <div style={s.highlightsCard}>
              <h2 style={s.highlightsTitle}>What's Included</h2>
              <div style={s.highlightsList}>
                {getHighlights(service.category).map((h, i) => (
                  <div key={i} style={s.highlightItem}>
                    <span style={{
                      ...s.highlightIcon,
                      background: category.bg,
                      color: category.color,
                    }}>
                      {h.icon}
                    </span>
                    <p style={s.highlightText}>{h.text}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* ════════════════════════════
              RIGHT — Booking Form
          ════════════════════════════ */}
          <div style={s.rightCol}>
            <div style={s.bookingCard}>

              {/* Card header */}
              <div style={s.bookingCardHeader}>
                <h2 style={s.bookingCardTitle}>Book This Service</h2>
                <p style={s.bookingCardSubtitle}>
                  Select your preferred date and time
                </p>
              </div>

              <div style={s.bookingDivider} />

              {/* Success message */}
              {success && (
                <div style={s.successBox}>
                  <span style={s.successIcon}>🎉</span>
                  <div>
                    <p style={s.successTitle}>Booking Confirmed!</p>
                    <p style={s.successText}>
                      Redirecting to your bookings...
                    </p>
                  </div>
                </div>
              )}

              {/* Error */}
              {error && !success && (
                <div style={s.errorBox}>⚠ {error}</div>
              )}

              {!success && (
                <form onSubmit={handleBooking} style={s.bookingForm}>

                  {/* Booking summary */}
                  <div style={s.bookingSummary}>
                    <div style={s.summaryRow}>
                      <span style={s.summaryLabel}>Service</span>
                      <span style={s.summaryValue}>{service.title}</span>
                    </div>
                    <div style={s.summaryRow}>
                      <span style={s.summaryLabel}>Location</span>
                      <span style={s.summaryValue}>
                        {service.provider?.place || "—"}
                      </span>
                    </div>
                    <div style={s.summaryRow}>
                      <span style={s.summaryLabel}>Rate</span>
                      <span style={{
                        ...s.summaryValue,
                        color: "#16a34a",
                        fontWeight: 700,
                      }}>
                        ₹{service.pricePerHour}/hr
                      </span>
                    </div>
                    <div style={s.summaryRow}>
                      <span style={s.summaryLabel}>Provider</span>
                      <span style={s.summaryValue}>
                        {service.provider?.name}
                      </span>
                    </div>
                    <div style={s.summaryRow}>
                      <span style={s.summaryLabel}>Booking for</span>
                      <span style={s.summaryValue}>{user?.name}</span>
                    </div>
                  </div>

                  <div style={s.bookingDivider} />

                  {/* Date picker */}
                  <div style={s.fieldGroup}>
                    <label style={s.fieldLabel}>
                      📅 Select Date <span style={s.required}>*</span>
                    </label>
                    <input
                      style={s.dateInput}
                      type="date"
                      value={bookingDate}
                      min={today}
                      onChange={(e) => {
                        setBookingDate(e.target.value);
                        setError("");
                      }}
                      required
                    />
                  </div>

                  {/* Time slot picker */}
                  <div style={s.fieldGroup}>
                    <label style={s.fieldLabel}>
                      🕐 Select Time Slot <span style={s.required}>*</span>
                    </label>
                    <div style={s.slotsGrid}>
                      {TIME_SLOTS.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          style={{
                            ...s.slotBtn,
                            ...(timeSlot === slot ? {
                              background: "linear-gradient(135deg, #0f4c75, #1a6ea8)",
                              color: "#fff",
                              border: "1.5px solid #0f4c75",
                            } : {}),
                          }}
                          onClick={() => {
                            setTimeSlot(slot);
                            setError("");
                          }}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Selected summary */}
                  {bookingDate && timeSlot && (
                    <div style={s.selectedSummary}>
                      <p style={s.selectedSummaryTitle}>
                        ✅ Booking Summary
                      </p>
                      <p style={s.selectedSummaryItem}>
                        📅 {new Date(bookingDate).toLocaleDateString("en-IN", {
                          weekday: "long",
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </p>
                      <p style={s.selectedSummaryItem}>🕐 {timeSlot}</p>
                      <p style={s.selectedSummaryItem}>
                        💰 ₹{service.pricePerHour} (1 hour)
                      </p>
                    </div>
                  )}

                  {/* Submit */}
                  <button
                    type="submit"
                    style={
                      booking
                        ? { ...s.submitBtn, opacity: 0.7, cursor: "not-allowed" }
                        : s.submitBtn
                    }
                    disabled={booking}
                  >
                    {booking ? (
                      <span style={s.spinner} />
                    ) : (
                      "📅 Confirm Booking"
                    )}
                  </button>

                  <p style={s.bookingNote}>
                    By booking, you agree to our terms. You can cancel
                    anytime before the provider confirms.
                  </p>
                </form>
              )}

            </div>

            {/* Location info */}
            <div style={s.locationCard}>
              <p style={s.locationTitle}>📍 Service Location</p>
              <p style={s.locationText}>
                This service is available in{" "}
                <strong>{user?.place || "your city"}</strong>.
                The provider will come to your location.
              </p>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

// ── Category-specific highlights ──
const getHighlights = (category) => {
  const map = {
    ELECTRICIAN: [
      { icon: "⚡", text: "Full wiring inspection and repair" },
      { icon: "🔌", text: "Socket and switch installation" },
      { icon: "💡", text: "Lighting setup and fixture replacement" },
      { icon: "🛡", text: "Safety check and earthing verification" },
    ],
    PLUMBER: [
      { icon: "🔧", text: "Pipe leak detection and repair" },
      { icon: "🚿", text: "Tap and shower installation" },
      { icon: "🪠", text: "Drain unclogging and maintenance" },
      { icon: "🌡", text: "Water heater installation and repair" },
    ],
    TUTOR: [
      { icon: "📚", text: "Personalised study plan" },
      { icon: "✏", text: "Homework and assignment help" },
      { icon: "🧠", text: "Concept clarity and doubt solving" },
      { icon: "📊", text: "Progress tracking and feedback" },
    ],
    CLEANER: [
      { icon: "🧹", text: "Full home deep cleaning" },
      { icon: "🧴", text: "Eco-friendly cleaning products" },
      { icon: "🪟", text: "Window and surface polishing" },
      { icon: "🛁", text: "Bathroom and kitchen sanitisation" },
    ],
  };
  return map[category] || [
    { icon: "✅", text: "Professional service" },
    { icon: "⭐", text: "Verified provider" },
  ];
};

// ── Styles ──
const s = {
  page: {
    minHeight: "100vh",
    background: "#f8faff",
    fontFamily: "'DM Sans', sans-serif",
  },

  // Top bar
  topBar: {
    background: "#fff",
    borderBottom: "1px solid #e8eef8",
    padding: "12px 24px",
  },
  topBarInner: {
    maxWidth: "1200px",
    margin: "0 auto",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  backLink: {
    background: "transparent",
    border: "none",
    color: "#0f4c75",
    fontSize: "0.9rem",
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif",
    padding: 0,
  },

  inner: {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "36px 24px 60px",
  },
  layout: {
    display: "grid",
    gridTemplateColumns: "1fr 420px",
    gap: "28px",
    alignItems: "flex-start",
  },

  // Left col
  leftCol: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },

providerPhone: {
  fontSize    : "0.82rem",
  fontWeight  : 600,
  color       : "#16a34a",
  background  : "#f0fdf4",
  border      : "1px solid #bbf7d0",
  borderRadius: "99px",
  padding     : "3px 10px",
  margin      : 0,
  display     : "inline-block",
},

  // Category header
  categoryHeader: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    padding: "24px",
    borderRadius: "16px",
  },
  categoryIconWrap: {
    width: "56px",
    height: "56px",
    borderRadius: "14px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  categoryIcon: { fontSize: "1.6rem" },
  categoryBadge: {
    display: "inline-block",
    fontSize: "0.72rem",
    fontWeight: 700,
    borderRadius: "99px",
    padding: "3px 10px",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    marginBottom: "6px",
  },
  serviceTitle: {
    fontFamily: "'Syne', sans-serif",
    fontSize: "1.6rem",
    fontWeight: 800,
    color: "#0a0f1e",
    margin: 0,
    lineHeight: 1.2,
  },

  // Price card
  priceCard: {
    background: "#fff",
    borderRadius: "16px",
    border: "1px solid #e8eef8",
    padding: "20px 24px",
    display: "flex",
    alignItems: "center",
    gap: "24px",
    boxShadow: "0 2px 12px rgba(15,76,117,0.07)",
  },
  priceLeft: {
    display: "flex",
    alignItems: "baseline",
    gap: "6px",
  },
  priceAmount: {
    fontFamily: "'Syne', sans-serif",
    fontSize: "2.2rem",
    fontWeight: 800,
    color: "#0f4c75",
  },
  priceLabel: {
    fontSize: "0.9rem",
    color: "#9ca3af",
  },
  priceDivider: {
    width: "1px",
    height: "40px",
    background: "#e5e7eb",
  },
  priceRight: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  priceNote: {
    fontSize: "0.85rem",
    color: "#6b7280",
    margin: 0,
  },

  // Description
  descCard: {
    background: "#fff",
    borderRadius: "16px",
    border: "1px solid #e8eef8",
    padding: "24px",
    boxShadow: "0 2px 12px rgba(15,76,117,0.07)",
  },
  descTitle: {
    fontFamily: "'Syne', sans-serif",
    fontSize: "1rem",
    fontWeight: 700,
    color: "#0a0f1e",
    margin: "0 0 12px",
  },
  descText: {
    fontSize: "0.9rem",
    color: "#4b5563",
    lineHeight: 1.75,
    margin: 0,
  },

  // Provider
  providerCard: {
    background: "#fff",
    borderRadius: "16px",
    border: "1px solid #e8eef8",
    padding: "24px",
    boxShadow: "0 2px 12px rgba(15,76,117,0.07)",
  },
  providerCardTitle: {
    fontFamily: "'Syne', sans-serif",
    fontSize: "1rem",
    fontWeight: 700,
    color: "#0a0f1e",
    margin: "0 0 16px",
  },
  providerRow: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },
  providerAvatar: {
    width: "52px",
    height: "52px",
    borderRadius: "14px",
    background: "linear-gradient(135deg, #7c3aed, #a78bfa)",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "1.3rem",
    fontWeight: 700,
    flexShrink: 0,
  },
  providerInfo: {
    display: "flex",
    flexDirection: "column",
    gap: "3px",
  },
  providerName: {
    fontFamily: "'Syne', sans-serif",
    fontSize: "1rem",
    fontWeight: 700,
    color: "#0a0f1e",
    margin: 0,
  },
  providerEmail: {
    fontSize: "0.82rem",
    color: "#6b7280",
    margin: 0,
  },
  providerBadge: {
    display: "inline-block",
    fontSize: "0.72rem",
    fontWeight: 600,
    color: "#16a34a",
    background: "#f0fdf4",
    border: "1px solid #bbf7d0",
    borderRadius: "99px",
    padding: "3px 10px",
    marginTop: "2px",
  },

  // Highlights
  highlightsCard: {
    background: "#fff",
    borderRadius: "16px",
    border: "1px solid #e8eef8",
    padding: "24px",
    boxShadow: "0 2px 12px rgba(15,76,117,0.07)",
  },
  highlightsTitle: {
    fontFamily: "'Syne', sans-serif",
    fontSize: "1rem",
    fontWeight: 700,
    color: "#0a0f1e",
    margin: "0 0 16px",
  },
  highlightsList: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "12px",
  },
  highlightItem: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  highlightIcon: {
    width: "32px",
    height: "32px",
    borderRadius: "8px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "0.9rem",
    flexShrink: 0,
  },
  highlightText: {
    fontSize: "0.82rem",
    color: "#374151",
    margin: 0,
    lineHeight: 1.4,
  },

  // Right col — booking card
  rightCol: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
    position: "sticky",
    top: "80px",
  },
  bookingCard: {
    background: "#fff",
    borderRadius: "20px",
    border: "1px solid #e8eef8",
    boxShadow: "0 8px 32px rgba(15,76,117,0.12)",
    overflow: "hidden",
  },
  bookingCardHeader: {
    background: "linear-gradient(135deg, #0a0f1e, #0f4c75)",
    padding: "24px",
  },
  bookingCardTitle: {
    fontFamily: "'Syne', sans-serif",
    fontSize: "1.2rem",
    fontWeight: 800,
    color: "#f0f4ff",
    margin: "0 0 4px",
  },
  bookingCardSubtitle: {
    fontSize: "0.85rem",
    color: "rgba(240,244,255,0.6)",
    margin: 0,
  },
  bookingDivider: {
    height: "1px",
    background: "#f1f5f9",
  },

  // Booking form
  bookingForm: {
    padding: "20px",
    display: "flex",
    flexDirection: "column",
    gap: "18px",
  },

  // Summary
  bookingSummary: {
    background: "#f8faff",
    borderRadius: "12px",
    border: "1px solid #e8eef8",
    padding: "14px 16px",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  summaryRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  summaryLabel: {
    fontSize: "0.78rem",
    color: "#9ca3af",
    fontWeight: 500,
  },
  summaryValue: {
    fontSize: "0.82rem",
    color: "#111827",
    fontWeight: 600,
    maxWidth: "200px",
    textAlign: "right",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },

  // Fields
  fieldGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  fieldLabel: {
    fontSize: "0.85rem",
    fontWeight: 600,
    color: "#374151",
  },
  required: { color: "#dc2626" },
  dateInput: {
    padding: "11px 14px",
    border: "1.5px solid #e5e7eb",
    borderRadius: "10px",
    fontSize: "0.9rem",
    color: "#111827",
    background: "#f9fafb",
    outline: "none",
    fontFamily: "'DM Sans', sans-serif",
    width: "100%",
    boxSizing: "border-box",
  },

  // Time slots grid
  slotsGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "8px",
  },
  slotBtn: {
    padding: "9px 6px",
    background: "#f9fafb",
    border: "1.5px solid #e5e7eb",
    borderRadius: "8px",
    fontSize: "0.75rem",
    fontWeight: 500,
    color: "#374151",
    cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif",
    transition: "all 0.15s",
    textAlign: "center",
  },

  // Selected summary
  selectedSummary: {
    background: "#f0fdf4",
    border: "1px solid #bbf7d0",
    borderRadius: "12px",
    padding: "14px 16px",
    display: "flex",
    flexDirection: "column",
    gap: "5px",
  },
  selectedSummaryTitle: {
    fontSize: "0.82rem",
    fontWeight: 700,
    color: "#16a34a",
    margin: "0 0 4px",
  },
  selectedSummaryItem: {
    fontSize: "0.8rem",
    color: "#374151",
    margin: 0,
  },

  // Submit
  submitBtn: {
    padding: "14px",
    background: "linear-gradient(135deg, #0f4c75, #1a6ea8)",
    color: "#fff",
    border: "none",
    borderRadius: "12px",
    fontSize: "1rem",
    fontWeight: 700,
    cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "50px",
    transition: "opacity 0.2s",
    letterSpacing: "0.02em",
  },
  spinner: {
    width: "20px",
    height: "20px",
    border: "2px solid rgba(255,255,255,0.3)",
    borderTop: "2px solid #fff",
    borderRadius: "50%",
    animation: "spin 0.7s linear infinite",
    display: "inline-block",
  },
  bookingNote: {
    fontSize: "0.72rem",
    color: "#9ca3af",
    textAlign: "center",
    margin: 0,
    lineHeight: 1.5,
  },

  // Success / Error
  successBox: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    background: "#f0fdf4",
    border: "1px solid #bbf7d0",
    borderRadius: "12px",
    padding: "16px",
    margin: "16px",
  },
  successIcon: { fontSize: "1.8rem" },
  successTitle: {
    fontSize: "0.95rem",
    fontWeight: 700,
    color: "#16a34a",
    margin: "0 0 3px",
  },
  successText: {
    fontSize: "0.82rem",
    color: "#6b7280",
    margin: 0,
  },
  errorBox: {
    background: "#fff1f2",
    border: "1px solid #fecdd3",
    color: "#be123c",
    borderRadius: "10px",
    padding: "12px 16px",
    fontSize: "0.875rem",
    margin: "16px",
  },

  // Location card
  locationCard: {
    background: "#fff",
    borderRadius: "14px",
    border: "1px solid #e8eef8",
    padding: "16px 20px",
    boxShadow: "0 2px 10px rgba(15,76,117,0.06)",
  },
  locationTitle: {
    fontSize: "0.875rem",
    fontWeight: 700,
    color: "#0a0f1e",
    margin: "0 0 6px",
  },
  locationText: {
    fontSize: "0.82rem",
    color: "#6b7280",
    margin: 0,
    lineHeight: 1.6,
  },

  // Error page
  errorPage: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "'DM Sans', sans-serif",
    gap: "12px",
    padding: "24px",
  },
  errorPageIcon: { fontSize: "3rem" },
  errorPageTitle: {
    fontFamily: "'Syne', sans-serif",
    fontSize: "1.4rem",
    fontWeight: 700,
    color: "#0a0f1e",
    margin: 0,
  },
  errorPageText: {
    fontSize: "0.9rem",
    color: "#6b7280",
    margin: 0,
  },
  backBtn: {
    padding: "11px 24px",
    background: "linear-gradient(135deg, #0f4c75, #1a6ea8)",
    color: "#fff",
    border: "none",
    borderRadius: "10px",
    fontSize: "0.9rem",
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif",
    marginTop: "8px",
  },
};

export default ServiceDetailPage;