import { useState } from "react";
import useBookings from "../../hooks/useBookings";
import BookingCard from "../../components/bookings/BookingCard";
import BookingStatusForm from "../../components/bookings/BookingStatusForm";
import StatusBadge from "../../components/common/StatusBadge";
import Loader from "../../components/common/Loader";

const STATUSES = ["ALL", "PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"];
const CATEGORIES = ["ALL", "ELECTRICIAN", "PLUMBER", "TUTOR", "CLEANER"];

const ProviderBookingsPage = () => {
  const {
    filteredBookings,
    stats,
    loading,
    error,
    success,
    filterStatus,
    filterCategory,
    searchQuery,
    setFilterStatus,
    setFilterCategory,
    setSearchQuery,
    updateBookingStatus,
    fetchBookings,
  } = useBookings();

  const [expandedId, setExpandedId] = useState(null);
  const [activeTab, setActiveTab] = useState("ALL");

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setFilterStatus(tab);
  };

  const handleStatusUpdated = (bookingId, newStatus) => {
    updateBookingStatus(bookingId, newStatus);
    if (newStatus === "CONFIRMED" || newStatus === "COMPLETED") {
      setExpandedId(null);
    }
  };

  const tabCounts = {
    ALL: stats.total,
    PENDING: stats.pending,
    CONFIRMED: stats.confirmed,
    COMPLETED: stats.completed,
    CANCELLED: stats.cancelled,
  };

  if (loading) return <Loader />;

  return (
    <div style={s.page}>
      <div style={s.inner}>

        {/* ── Header ── */}
        <div style={s.header}>
          <div>
            <h1 style={s.title}>Incoming Bookings</h1>
            <p style={s.subtitle}>
              Manage all bookings from your customers.
            </p>
          </div>
          <button style={s.refreshBtn} onClick={fetchBookings}>
            🔄 Refresh
          </button>
        </div>

        {/* ── Stats Row ── */}
        <div style={s.statsRow}>
          {[
            { icon: "📋", label: "Total", value: stats.total, color: "#0f4c75", bg: "#e0f2fe" },
            { icon: "🕐", label: "Pending", value: stats.pending, color: "#d97706", bg: "#fffbeb" },
            { icon: "✅", label: "Confirmed", value: stats.confirmed, color: "#0284c7", bg: "#e0f2fe" },
            { icon: "🏁", label: "Completed", value: stats.completed, color: "#16a34a", bg: "#f0fdf4" },
            { icon: "✕", label: "Cancelled", value: stats.cancelled, color: "#dc2626", bg: "#fff1f2" },
            { icon: "💰", label: "Revenue", value: `₹${stats.revenue.toLocaleString()}`, color: "#16a34a", bg: "#f0fdf4" },
          ].map((stat) => (
            <div key={stat.label} style={s.statCard}>
              <div style={{ ...s.statIconWrap, background: stat.bg }}>
                <span style={s.statIcon}>{stat.icon}</span>
              </div>
              <div>
                <p style={s.statLabel}>{stat.label}</p>
                <p style={{ ...s.statValue, color: stat.color }}>
                  {stat.value}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* ── Tabs ── */}
        <div style={s.tabsWrap}>
          <div style={s.tabs}>
            {STATUSES.map((status) => (
              <button
                key={status}
                style={{
                  ...s.tab,
                  ...(activeTab === status ? s.tabActive : {}),
                  // Highlight pending tab with orange dot
                  ...(status === "PENDING" && stats.pending > 0 && activeTab !== "PENDING"
                    ? s.tabUrgent : {}),
                }}
                onClick={() => handleTabChange(status)}
              >
                {status === "PENDING" && stats.pending > 0 && activeTab !== "PENDING" && (
                  <span style={s.urgentDot} />
                )}
                {status === "ALL"
                  ? "All"
                  : status.charAt(0) + status.slice(1).toLowerCase()}
                <span style={{
                  ...s.tabCount,
                  ...(activeTab === status ? s.tabCountActive : {}),
                }}>
                  {tabCounts[status]}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* ── Filters ── */}
        <div style={s.filtersWrap}>
          <div style={s.searchWrap}>
            <span style={s.searchIcon}>🔍</span>
            <input
              style={s.searchInput}
              type="text"
              placeholder="Search by service, customer name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                style={s.clearBtn}
                onClick={() => setSearchQuery("")}
              >
                ✕
              </button>
            )}
          </div>

          <div style={s.filterRow}>
            <span style={s.filterLabel}>Category:</span>
            <div style={s.filterBtns}>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  style={{
                    ...s.filterBtn,
                    ...(filterCategory === cat ? s.filterBtnActive : {}),
                  }}
                  onClick={() => setFilterCategory(cat)}
                >
                  {cat === "ALL"
                    ? "All"
                    : `${getCategoryIcon(cat)} ${cat.charAt(0) + cat.slice(1).toLowerCase()}`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ── Feedback ── */}
        {error && <div style={s.errorBox}>⚠ {error}</div>}
        {success && <div style={s.successBox}>✅ {success}</div>}

        {/* ── Pending alert banner ── */}
        {stats.pending > 0 && activeTab === "ALL" && (
          <div style={s.pendingBanner}>
            <span style={s.pendingBannerIcon}>🔔</span>
            <p style={s.pendingBannerText}>
              You have <strong>{stats.pending}</strong> pending booking
              {stats.pending !== 1 ? "s" : ""} waiting for your response.
            </p>
            <button
              style={s.pendingBannerBtn}
              onClick={() => handleTabChange("PENDING")}
            >
              Review Now →
            </button>
          </div>
        )}

        {/* ── Results count ── */}
        <p style={s.resultsText}>
          Showing <strong>{filteredBookings.length}</strong> booking
          {filteredBookings.length !== 1 ? "s" : ""}
        </p>

        {/* ── Bookings List ── */}
        {filteredBookings.length === 0 ? (
          <div style={s.emptyState}>
            <span style={s.emptyIcon}>📭</span>
            <p style={s.emptyTitle}>No bookings found</p>
            <p style={s.emptyText}>
              {activeTab === "ALL"
                ? "No customers have booked your services yet."
                : `No ${activeTab.toLowerCase()} bookings at the moment.`}
            </p>
            {activeTab !== "ALL" && (
              <button
                style={s.emptyBtn}
                onClick={() => handleTabChange("ALL")}
              >
                View All Bookings
              </button>
            )}
          </div>
        ) : (
          <div style={s.bookingsList}>
            {filteredBookings.map((booking) => (
              <div key={booking._id} style={s.bookingItem}>

                {/* ── Collapsed header ── */}
                <div
                  style={{
                    ...s.bookingHeader,
                    ...(expandedId === booking._id
                      ? s.bookingHeaderExpanded : {}),
                  }}
                  onClick={() =>
                    setExpandedId((p) =>
                      p === booking._id ? null : booking._id
                    )
                  }
                >
                  {/* Left */}
                  <div style={s.bookingHeaderLeft}>
                    <div style={s.bookingCatIcon}>
                      {getCategoryIcon(booking.service?.category)}
                    </div>
                    <div style={s.bookingHeaderInfo}>
                      <p style={s.bookingServiceName}>
                        {booking.service?.title}
                      </p>
                      <p style={s.bookingCustomerName}>
                        👤 {booking.customer?.name}
                        <span style={s.bookingCustomerEmail}>
                          {" "}· {booking.customer?.email}
                        </span>
                        {booking.customer?.place && (
                          <span style={s.bookingCustomerPlace}>
                            {" "}📍 {booking.customer.place}
                          </span>
                        )}
                        {booking.customer?.phone && (
                          <span style={s.bookingCustomerPhone}>
                            {" "}📞 {booking.customer.phone}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Right */}
                  <div style={s.bookingHeaderRight}>
                    <StatusBadge status={booking.status} size="sm" />
                    <div style={s.bookingHeaderMeta}>
                      <span style={s.bookingPrice}>
                        ₹{booking.totalPrice}
                      </span>
                      <span style={s.bookingDate}>
                        📅 {new Date(booking.bookingDate)
                          .toLocaleDateString("en-IN", {
                            day: "numeric", month: "short",
                          })}
                      </span>
                      <span style={s.bookingSlot}>
                        🕐 {booking.timeSlot}
                      </span>
                    </div>
                    <span style={{
                      ...s.chevron,
                      transform: expandedId === booking._id
                        ? "rotate(180deg)" : "rotate(0deg)",
                    }}>
                      ▾
                    </span>
                  </div>
                </div>

                {/* ── Expanded: BookingCard + StatusForm ── */}
                {expandedId === booking._id && (
                  <div style={s.bookingExpanded}>
                    <div style={s.expandedGrid}>

                      {/* Booking card */}
                      <BookingCard
                        booking={booking}
                        onStatusChange={(id, newStatus) =>
                          handleStatusUpdated(id, newStatus)
                        }
                      />

                      {/* Status form — only for PENDING or CONFIRMED */}
                      {["PENDING", "CONFIRMED"].includes(booking.status) && (
                        <BookingStatusForm
                          booking={booking}
                          onStatusUpdated={(id, newStatus) =>
                            handleStatusUpdated(id, newStatus)
                          }
                        />
                      )}

                    </div>
                  </div>
                )}

              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};

// ── Helper ──
const getCategoryIcon = (cat) =>
  ({ ELECTRICIAN: "⚡", PLUMBER: "🔧", TUTOR: "📚", CLEANER: "🧹" }[cat] || "🛠");

// ── Styles ──
const s = {
  page: {
    minHeight: "100vh",
    background: "#f8faff",
    fontFamily: "'DM Sans', sans-serif",
  },
  inner: {
    maxWidth: "1000px",
    margin: "0 auto",
    padding: "40px 24px",
  },

  // Header
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "28px",
    flexWrap: "wrap",
    gap: "16px",
  },
  title: {
    fontFamily: "'Syne', sans-serif",
    fontSize: "2rem",
    fontWeight: 800,
    color: "#0a0f1e",
    margin: "0 0 6px",
  },
  subtitle: {
    fontSize: "0.95rem",
    color: "#6b7280",
    margin: 0,
  },


  // phone
  bookingCustomerPhone: {
  color       : "#16a34a",
  fontWeight  : 600,
  fontSize    : "0.75rem",
  background  : "#f0fdf4",
  borderRadius: "99px",
  padding     : "1px 7px",
  marginLeft  : "4px",
},

  refreshBtn: {
    padding: "10px 20px",
    background: "#fff",
    color: "#0f4c75",
    border: "1.5px solid #0f4c75",
    borderRadius: "10px",
    fontSize: "0.875rem",
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif",
  },

  // new for place
  bookingCustomerPlace: {
    color: "#0f4c75",
    fontWeight: 600,
    fontSize: "0.75rem",
    background: "#e0f2fe",
    borderRadius: "99px",
    padding: "1px 7px",
    marginLeft: "4px",
  },



  // Stats
  statsRow: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(140px,1fr))",
    gap: "14px",
    marginBottom: "28px",
  },
  statCard: {
    background: "#fff",
    borderRadius: "14px",
    border: "1px solid #e8eef8",
    padding: "16px",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    boxShadow: "0 2px 10px rgba(15,76,117,0.06)",
  },
  statIconWrap: {
    width: "38px",
    height: "38px",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  statIcon: { fontSize: "1.1rem" },
  statLabel: {
    fontSize: "0.72rem",
    color: "#9ca3af",
    margin: "0 0 3px",
    fontWeight: 500,
    textTransform: "uppercase",
    letterSpacing: "0.04em",
  },
  statValue: {
    fontFamily: "'Syne', sans-serif",
    fontSize: "1.2rem",
    fontWeight: 800,
    margin: 0,
    lineHeight: 1,
  },

  // Tabs
  tabsWrap: {
    marginBottom: "16px",
    overflowX: "auto",
    paddingBottom: "2px",
  },
  tabs: {
    display: "flex",
    gap: "4px",
    background: "#fff",
    border: "1px solid #e8eef8",
    borderRadius: "12px",
    padding: "6px",
    width: "fit-content",
    boxShadow: "0 2px 10px rgba(15,76,117,0.06)",
  },
  tab: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "8px 16px",
    borderRadius: "8px",
    border: "none",
    background: "transparent",
    fontSize: "0.875rem",
    fontWeight: 500,
    color: "#6b7280",
    cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif",
    transition: "all 0.2s",
    whiteSpace: "nowrap",
    position: "relative",
  },
  tabActive: {
    background: "linear-gradient(135deg, #0f4c75, #1a6ea8)",
    color: "#fff",
    fontWeight: 600,
  },
  tabUrgent: {
    color: "#d97706",
  },
  urgentDot: {
    width: "7px",
    height: "7px",
    borderRadius: "50%",
    background: "#f59e0b",
    flexShrink: 0,
    animation: "pulse 1.5s ease-in-out infinite",
  },
  tabCount: {
    background: "#f1f5f9",
    color: "#6b7280",
    borderRadius: "99px",
    padding: "1px 8px",
    fontSize: "0.75rem",
    fontWeight: 700,
    minWidth: "20px",
    textAlign: "center",
  },
  tabCountActive: {
    background: "rgba(255,255,255,0.25)",
    color: "#fff",
  },

  // Filters
  filtersWrap: {
    background: "#fff",
    borderRadius: "14px",
    border: "1px solid #e8eef8",
    padding: "16px 20px",
    marginBottom: "16px",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    boxShadow: "0 2px 10px rgba(15,76,117,0.05)",
  },
  searchWrap: {
    position: "relative",
    display: "flex",
    alignItems: "center",
  },
  searchIcon: {
    position: "absolute",
    left: "13px",
    fontSize: "0.9rem",
    pointerEvents: "none",
  },
  searchInput: {
    width: "100%",
    padding: "10px 36px",
    border: "1.5px solid #e5e7eb",
    borderRadius: "10px",
    fontSize: "0.875rem",
    color: "#111827",
    background: "#f9fafb",
    outline: "none",
    fontFamily: "'DM Sans', sans-serif",
    boxSizing: "border-box",
  },
  clearBtn: {
    position: "absolute",
    right: "12px",
    background: "transparent",
    border: "none",
    color: "#9ca3af",
    cursor: "pointer",
    fontSize: "0.8rem",
    padding: "4px",
  },
  filterRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    flexWrap: "wrap",
  },
  filterLabel: {
    fontSize: "0.75rem",
    fontWeight: 600,
    color: "#6b7280",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    whiteSpace: "nowrap",
  },
  filterBtns: {
    display: "flex",
    gap: "6px",
    flexWrap: "wrap",
  },
  filterBtn: {
    padding: "5px 12px",
    background: "#f9fafb",
    border: "1.5px solid #e5e7eb",
    borderRadius: "99px",
    fontSize: "0.78rem",
    fontWeight: 500,
    color: "#6b7280",
    cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif",
    transition: "all 0.2s",
  },
  filterBtnActive: {
    background: "#e0f2fe",
    border: "1.5px solid #0f4c75",
    color: "#0f4c75",
    fontWeight: 600,
  },

  // Feedback
  errorBox: {
    background: "#fff1f2",
    border: "1px solid #fecdd3",
    color: "#be123c",
    borderRadius: "10px",
    padding: "12px 16px",
    fontSize: "0.875rem",
    marginBottom: "14px",
  },
  successBox: {
    background: "#f0fdf4",
    border: "1px solid #bbf7d0",
    color: "#16a34a",
    borderRadius: "10px",
    padding: "12px 16px",
    fontSize: "0.875rem",
    marginBottom: "14px",
  },

  // Pending banner
  pendingBanner: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    background: "#fffbeb",
    border: "1px solid #fde68a",
    borderRadius: "12px",
    padding: "14px 18px",
    marginBottom: "16px",
    flexWrap: "wrap",
  },
  pendingBannerIcon: { fontSize: "1.2rem" },
  pendingBannerText: {
    flex: 1,
    fontSize: "0.875rem",
    color: "#92400e",
    margin: 0,
  },
  pendingBannerBtn: {
    padding: "7px 16px",
    background: "#f59e0b",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    fontSize: "0.82rem",
    fontWeight: 700,
    cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif",
    whiteSpace: "nowrap",
  },

  resultsText: {
    fontSize: "0.875rem",
    color: "#6b7280",
    margin: "0 0 16px",
  },

  // Bookings list
  bookingsList: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  bookingItem: {
    background: "#fff",
    borderRadius: "14px",
    border: "1px solid #e8eef8",
    overflow: "hidden",
    boxShadow: "0 2px 10px rgba(15,76,117,0.06)",
    transition: "box-shadow 0.2s",
  },
  bookingHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "16px 20px",
    cursor: "pointer",
    gap: "16px",
    transition: "background 0.15s",
    flexWrap: "wrap",
  },
  bookingHeaderExpanded: {
    background: "#f0f9ff",
    borderBottom: "1px solid #e8eef8",
  },
  bookingHeaderLeft: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    flex: 1,
    minWidth: 0,
  },
  bookingCatIcon: {
    width: "38px",
    height: "38px",
    borderRadius: "10px",
    background: "#f0f9ff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "1rem",
    flexShrink: 0,
  },
  bookingHeaderInfo: { minWidth: 0 },
  bookingServiceName: {
    fontSize: "0.9rem",
    fontWeight: 700,
    color: "#111827",
    margin: "0 0 3px",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  bookingCustomerName: {
    fontSize: "0.78rem",
    color: "#374151",
    margin: 0,
    fontWeight: 500,
  },
  bookingCustomerEmail: {
    color: "#9ca3af",
    fontWeight: 400,
  },
  bookingHeaderRight: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    flexShrink: 0,
    flexWrap: "wrap",
  },
  bookingHeaderMeta: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    gap: "2px",
  },
  bookingPrice: {
    fontSize: "0.9rem",
    fontWeight: 700,
    color: "#16a34a",
  },
  bookingDate: {
    fontSize: "0.75rem",
    color: "#6b7280",
  },
  bookingSlot: {
    fontSize: "0.72rem",
    color: "#9ca3af",
  },
  chevron: {
    color: "#9ca3af",
    fontSize: "0.9rem",
    transition: "transform 0.2s",
  },
  bookingExpanded: {
    padding: "20px",
    background: "#f8faff",
  },
  expandedGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "16px",
  },

  // Empty state
  emptyState: {
    textAlign: "center",
    padding: "60px 24px",
    background: "#fff",
    borderRadius: "20px",
    border: "1px solid #e8eef8",
  },
  emptyIcon: {
    fontSize: "3.5rem",
    display: "block",
    marginBottom: "16px",
  },
  emptyTitle: {
    fontFamily: "'Syne', sans-serif",
    fontSize: "1.2rem",
    fontWeight: 700,
    color: "#374151",
    margin: "0 0 8px",
  },
  emptyText: {
    fontSize: "0.9rem",
    color: "#9ca3af",
    margin: "0 0 24px",
    lineHeight: 1.6,
  },
  emptyBtn: {
    padding: "11px 24px",
    background: "linear-gradient(135deg, #0f4c75, #1a6ea8)",
    color: "#fff",
    border: "none",
    borderRadius: "10px",
    fontSize: "0.9rem",
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif",
  },
};

export default ProviderBookingsPage;