import { useState } from "react";
import useBookings from "../../hooks/useBookings";
import BookingCard from "../../components/bookings/BookingCard";
import StatusBadge from "../../components/common/StatusBadge";
import Loader      from "../../components/common/Loader";

const STATUSES   = ["ALL", "PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"];
const CATEGORIES = ["ALL", "ELECTRICIAN", "PLUMBER", "TUTOR", "CLEANER"];

const AllBookingsPage = () => {
  const {
    filteredBookings,
    stats,
    loading,
    error,
    filterStatus,
    filterCategory,
    searchQuery,
    setFilterStatus,
    setFilterCategory,
    setSearchQuery,
    fetchBookings,
  } = useBookings();

  const [expandedId, setExpandedId] = useState(null);

  const toggleExpand = (id) =>
    setExpandedId((prev) => (prev === id ? null : id));

  if (loading) return <Loader />;

  return (
    <div style={s.page}>
      <div style={s.inner}>

        {/* ── Header ── */}
        <div style={s.header}>
          <div>
            <h1 style={s.title}>All Bookings</h1>
            <p style={s.subtitle}>
              Monitor and manage every booking across the platform.
            </p>
          </div>
          <button style={s.refreshBtn} onClick={fetchBookings}>
            🔄 Refresh
          </button>
        </div>

        {/* ── Stats Row ── */}
        <div style={s.statsRow}>
          {[
            { label: "Total",     value: stats.total,     color: "#0f4c75", bg: "#e0f2fe" },
            { label: "Pending",   value: stats.pending,   color: "#d97706", bg: "#fffbeb" },
            { label: "Confirmed", value: stats.confirmed, color: "#0284c7", bg: "#e0f2fe" },
            { label: "Completed", value: stats.completed, color: "#16a34a", bg: "#f0fdf4" },
            { label: "Cancelled", value: stats.cancelled, color: "#dc2626", bg: "#fff1f2" },
            { label: "Revenue",   value: `₹${stats.revenue.toLocaleString()}`, color: "#16a34a", bg: "#f0fdf4" },
          ].map((stat) => (
            <div key={stat.label} style={s.statPill}>
              <span style={{ ...s.statPillVal, color: stat.color }}>{stat.value}</span>
              <span style={s.statPillLabel}>{stat.label}</span>
            </div>
          ))}
        </div>

        {/* ── Filters ── */}
        <div style={s.filtersWrap}>

          {/* Search */}
          <div style={s.searchWrap}>
            <span style={s.searchIcon}>🔍</span>
            <input
              style={s.searchInput}
              type="text"
              placeholder="Search by service, customer, provider..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button style={s.clearSearch} onClick={() => setSearchQuery("")}>✕</button>
            )}
          </div>

          {/* Status filter */}
          <div style={s.filterRow}>
            <span style={s.filterLabel}>Status:</span>
            <div style={s.filterBtns}>
              {STATUSES.map((st) => (
                <button
                  key={st}
                  style={{
                    ...s.filterBtn,
                    ...(filterStatus === st ? s.filterBtnActive : {}),
                  }}
                  onClick={() => setFilterStatus(st)}
                >
                  {st === "ALL" ? "All" : <StatusBadge status={st} size="sm" />}
                </button>
              ))}
            </div>
          </div>

          {/* Category filter */}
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
                  {cat === "ALL" ? "All" : `${getCategoryIcon(cat)} ${cat}`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ── Error ── */}
        {error && <div style={s.errorBox}>⚠ {error}</div>}

        {/* ── Results count ── */}
        <div style={s.resultsRow}>
          <p style={s.resultsText}>
            Showing <strong>{filteredBookings.length}</strong> of{" "}
            <strong>{stats.total}</strong> bookings
          </p>
        </div>

        {/* ── Bookings List ── */}
        {filteredBookings.length === 0 ? (
          <div style={s.emptyState}>
            <span style={s.emptyIcon}>📭</span>
            <p style={s.emptyTitle}>No bookings found</p>
            <p style={s.emptyText}>Try adjusting your filters or search query.</p>
          </div>
        ) : (
          <div style={s.bookingsList}>
            {filteredBookings.map((booking) => (
              <div key={booking._id} style={s.bookingItem}>

                {/* Collapsed header — always visible */}
                <div
                  style={s.bookingHeader}
                  onClick={() => toggleExpand(booking._id)}
                >
                  {/* Left info */}
                  <div style={s.bookingHeaderLeft}>
                    <span style={s.bookingCategoryIcon}>
                      {getCategoryIcon(booking.service?.category)}
                    </span>
                    <div>
                      <p style={s.bookingServiceTitle}>
                        {booking.service?.title}
                      </p>
                      <p style={s.bookingMeta}>
                        {booking.customer?.name} → {booking.provider?.name}
                      </p>
                    </div>
                  </div>

                  {/* Right info */}
                  <div style={s.bookingHeaderRight}>
                    <StatusBadge status={booking.status} size="sm" />
                    <span style={s.bookingPrice}>₹{booking.totalPrice}</span>
                    <span style={s.bookingDate}>
                      {new Date(booking.bookingDate).toLocaleDateString("en-IN", {
                        day: "numeric", month: "short", year: "numeric",
                      })}
                    </span>
                    <span style={{
                      ...s.expandChevron,
                      transform: expandedId === booking._id
                        ? "rotate(180deg)"
                        : "rotate(0deg)",
                    }}>
                      ▾
                    </span>
                  </div>
                </div>

                {/* Expanded — full BookingCard */}
                {expandedId === booking._id && (
                  <div style={s.bookingExpanded}>
                    <BookingCard
                      booking={booking}
                      onStatusChange={() => fetchBookings()}
                    />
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
const getCategoryIcon = (cat) => ({
  ELECTRICIAN: "⚡",
  PLUMBER    : "🔧",
  TUTOR      : "📚",
  CLEANER    : "🧹",
}[cat] || "🛠");

// ── Styles ──
const s = {
  page: {
    minHeight : "100vh",
    background: "#f8faff",
    fontFamily: "'DM Sans', sans-serif",
  },
  inner: {
    maxWidth: "1200px",
    margin  : "0 auto",
    padding : "40px 24px",
  },

  // Header
  header: {
    display       : "flex",
    justifyContent: "space-between",
    alignItems    : "flex-start",
    marginBottom  : "28px",
    flexWrap      : "wrap",
    gap           : "16px",
  },
  title: {
    fontFamily: "'Syne', sans-serif",
    fontSize  : "2rem",
    fontWeight: 800,
    color     : "#0a0f1e",
    margin    : "0 0 6px",
  },
  subtitle: {
    fontSize: "0.95rem",
    color   : "#6b7280",
    margin  : 0,
  },
  refreshBtn: {
    padding     : "10px 20px",
    background  : "#fff",
    color       : "#0f4c75",
    border      : "1.5px solid #0f4c75",
    borderRadius: "10px",
    fontSize    : "0.875rem",
    fontWeight  : 600,
    cursor      : "pointer",
    fontFamily  : "'DM Sans', sans-serif",
  },

  // Stats row
  statsRow: {
    display  : "flex",
    gap      : "12px",
    flexWrap : "wrap",
    marginBottom: "24px",
  },
  statPill: {
    background  : "#fff",
    border      : "1px solid #e8eef8",
    borderRadius: "12px",
    padding     : "12px 18px",
    display     : "flex",
    flexDirection: "column",
    alignItems  : "center",
    gap         : "3px",
    boxShadow   : "0 1px 8px rgba(15,76,117,0.06)",
    flex        : 1,
    minWidth    : "80px",
  },
  statPillVal: {
    fontFamily: "'Syne', sans-serif",
    fontSize  : "1.3rem",
    fontWeight: 800,
    lineHeight: 1,
  },
  statPillLabel: {
    fontSize     : "0.7rem",
    color        : "#9ca3af",
    fontWeight   : 500,
    textTransform: "uppercase",
    letterSpacing: "0.05em",
  },

  // Filters
  filtersWrap: {
    background  : "#fff",
    borderRadius: "16px",
    border      : "1px solid #e8eef8",
    padding     : "20px",
    marginBottom: "20px",
    display     : "flex",
    flexDirection: "column",
    gap         : "16px",
    boxShadow   : "0 2px 12px rgba(15,76,117,0.06)",
  },
  searchWrap: {
    position  : "relative",
    display   : "flex",
    alignItems: "center",
  },
  searchIcon: {
    position     : "absolute",
    left         : "14px",
    fontSize     : "0.95rem",
    pointerEvents: "none",
  },
  searchInput: {
    width       : "100%",
    padding     : "11px 40px",
    border      : "1.5px solid #e5e7eb",
    borderRadius: "10px",
    fontSize    : "0.9rem",
    color       : "#111827",
    background  : "#f9fafb",
    outline     : "none",
    fontFamily  : "'DM Sans', sans-serif",
    boxSizing   : "border-box",
  },
  clearSearch: {
    position    : "absolute",
    right       : "12px",
    background  : "transparent",
    border      : "none",
    color       : "#9ca3af",
    cursor      : "pointer",
    fontSize    : "0.85rem",
    padding     : "4px",
  },
  filterRow: {
    display  : "flex",
    alignItems: "center",
    gap      : "12px",
    flexWrap : "wrap",
  },
  filterLabel: {
    fontSize     : "0.78rem",
    fontWeight   : 600,
    color        : "#6b7280",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    whiteSpace   : "nowrap",
    minWidth     : "60px",
  },
  filterBtns: {
    display : "flex",
    gap     : "8px",
    flexWrap: "wrap",
  },
  filterBtn: {
    padding     : "6px 14px",
    background  : "#f9fafb",
    border      : "1.5px solid #e5e7eb",
    borderRadius: "99px",
    fontSize    : "0.8rem",
    fontWeight  : 500,
    color       : "#6b7280",
    cursor      : "pointer",
    fontFamily  : "'DM Sans', sans-serif",
    transition  : "all 0.2s",
  },
  filterBtnActive: {
    background: "#e0f2fe",
    border    : "1.5px solid #0f4c75",
    color     : "#0f4c75",
    fontWeight: 600,
  },

  // Error
  errorBox: {
    background  : "#fff1f2",
    border      : "1px solid #fecdd3",
    color       : "#be123c",
    borderRadius: "10px",
    padding     : "12px 16px",
    fontSize    : "0.875rem",
    marginBottom: "16px",
  },

  // Results
  resultsRow: {
    marginBottom: "16px",
  },
  resultsText: {
    fontSize: "0.875rem",
    color   : "#6b7280",
    margin  : 0,
  },

  // Bookings list
  bookingsList: {
    display      : "flex",
    flexDirection: "column",
    gap          : "10px",
  },
  bookingItem: {
    background  : "#fff",
    borderRadius: "14px",
    border      : "1px solid #e8eef8",
    overflow    : "hidden",
    boxShadow   : "0 2px 10px rgba(15,76,117,0.06)",
  },
  bookingHeader: {
    display       : "flex",
    alignItems    : "center",
    justifyContent: "space-between",
    padding       : "16px 20px",
    cursor        : "pointer",
    gap           : "12px",
    transition    : "background 0.15s",
  },
  bookingHeaderLeft: {
    display   : "flex",
    alignItems: "center",
    gap       : "12px",
    minWidth  : 0,
    flex      : 1,
  },
  bookingCategoryIcon: {
    width         : "36px",
    height        : "36px",
    borderRadius  : "8px",
    background    : "#f0f9ff",
    display       : "flex",
    alignItems    : "center",
    justifyContent: "center",
    fontSize      : "1rem",
    flexShrink    : 0,
  },
  bookingServiceTitle: {
    fontSize    : "0.9rem",
    fontWeight  : 600,
    color       : "#111827",
    margin      : "0 0 3px",
    whiteSpace  : "nowrap",
    overflow    : "hidden",
    textOverflow: "ellipsis",
  },
  bookingMeta: {
    fontSize: "0.75rem",
    color   : "#9ca3af",
    margin  : 0,
  },
  bookingHeaderRight: {
    display   : "flex",
    alignItems: "center",
    gap       : "12px",
    flexShrink: 0,
  },
  bookingPrice: {
    fontSize  : "0.875rem",
    fontWeight: 700,
    color     : "#16a34a",
  },
  bookingDate: {
    fontSize: "0.78rem",
    color   : "#9ca3af",
  },
  expandChevron: {
    color    : "#9ca3af",
    fontSize : "0.9rem",
    transition: "transform 0.2s",
  },
  bookingExpanded: {
    borderTop: "1px solid #f1f5f9",
    padding  : "16px",
    background: "#f8faff",
  },

  // Empty state
  emptyState: {
    textAlign: "center",
    padding  : "60px 20px",
  },
  emptyIcon: {
    fontSize   : "3rem",
    display    : "block",
    marginBottom: "16px",
  },
  emptyTitle: {
    fontFamily: "'Syne', sans-serif",
    fontSize  : "1.2rem",
    fontWeight: 700,
    color     : "#374151",
    margin    : "0 0 8px",
  },
  emptyText: {
    fontSize: "0.9rem",
    color   : "#9ca3af",
    margin  : 0,
  },
};

export default AllBookingsPage;