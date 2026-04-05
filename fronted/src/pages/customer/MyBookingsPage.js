import { useState } from "react";
import useBookings  from "../../hooks/useBookings";
import BookingCard  from "../../components/bookings/BookingCard";
import StatusBadge  from "../../components/common/StatusBadge";
import Loader       from "../../components/common/Loader";

const STATUSES   = ["ALL", "PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"];
const CATEGORIES = ["ALL", "ELECTRICIAN", "PLUMBER", "TUTOR", "CLEANER"];

const MyBookingsPage = () => {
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
    cancelBooking,
    fetchBookings,
  } = useBookings();

  const [activeTab, setActiveTab] = useState("ALL");

  // Tab counts
  const tabCounts = {
    ALL      : stats.total,
    PENDING  : stats.pending,
    CONFIRMED: stats.confirmed,
    COMPLETED: stats.completed,
    CANCELLED: stats.cancelled,
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setFilterStatus(tab);
  };

  if (loading) return <Loader />;

  return (
    <div style={s.page}>
      <div style={s.inner}>

        {/* ── Header ── */}
        <div style={s.header}>
          <div>
            <h1 style={s.title}>My Bookings</h1>
            <p style={s.subtitle}>
              Track and manage all your service bookings.
            </p>
          </div>
          <button style={s.refreshBtn} onClick={fetchBookings}>
            🔄 Refresh
          </button>
        </div>

        {/* ── Stats Row ── */}
        <div style={s.statsRow}>
          {[
            { icon: "📋", label: "Total",     value: stats.total,     color: "#0f4c75", bg: "#e0f2fe" },
            { icon: "🕐", label: "Pending",   value: stats.pending,   color: "#d97706", bg: "#fffbeb" },
            { icon: "✅", label: "Confirmed", value: stats.confirmed, color: "#0284c7", bg: "#e0f2fe" },
            { icon: "🏁", label: "Completed", value: stats.completed, color: "#16a34a", bg: "#f0fdf4" },
            { icon: "💰", label: "Spent",     value: `₹${stats.revenue.toLocaleString()}`, color: "#7c3aed", bg: "#f5f3ff" },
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
                }}
                onClick={() => handleTabChange(status)}
              >
                {status === "ALL" ? "All" : status.charAt(0) + status.slice(1).toLowerCase()}
                <span
                  style={{
                    ...s.tabCount,
                    ...(activeTab === status ? s.tabCountActive : {}),
                  }}
                >
                  {tabCounts[status]}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* ── Filters ── */}
        <div style={s.filtersWrap}>
          {/* Search */}
          <div style={s.searchWrap}>
            <span style={s.searchIcon}>🔍</span>
            <input
              style={s.searchInput}
              type="text"
              placeholder="Search by service, provider..."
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
                  {cat === "ALL"
                    ? "All"
                    : `${getCategoryIcon(cat)} ${cat.charAt(0) + cat.slice(1).toLowerCase()}`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ── Feedback ── */}
        {error   && <div style={s.errorBox}>⚠ {error}</div>}
        {success && <div style={s.successBox}>✅ {success}</div>}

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
                ? "You haven't made any bookings yet. Browse services to get started."
                : `You have no ${activeTab.toLowerCase()} bookings.`}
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
              <BookingCard
                key={booking._id}
                booking={booking}
                onStatusChange={(id, newStatus) => {
                  cancelBooking(id);
                }}
              />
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
    minHeight : "100vh",
    background: "#f8faff",
    fontFamily: "'DM Sans', sans-serif",
  },
  inner: {
    maxWidth: "900px",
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

  // Stats
  statsRow: {
    display            : "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(150px,1fr))",
    gap                : "14px",
    marginBottom       : "28px",
  },
  statCard: {
    background  : "#fff",
    borderRadius: "14px",
    border      : "1px solid #e8eef8",
    padding     : "16px",
    display     : "flex",
    alignItems  : "center",
    gap         : "12px",
    boxShadow   : "0 2px 10px rgba(15,76,117,0.06)",
  },
  statIconWrap: {
    width         : "38px",
    height        : "38px",
    borderRadius  : "10px",
    display       : "flex",
    alignItems    : "center",
    justifyContent: "center",
    flexShrink    : 0,
  },
  statIcon : { fontSize: "1.1rem" },
  statLabel: {
    fontSize : "0.72rem",
    color    : "#9ca3af",
    margin   : "0 0 3px",
    fontWeight: 500,
    textTransform: "uppercase",
    letterSpacing: "0.04em",
  },
  statValue: {
    fontFamily: "'Syne', sans-serif",
    fontSize  : "1.2rem",
    fontWeight: 800,
    margin    : 0,
    lineHeight: 1,
  },

  // Tabs
  tabsWrap: {
    marginBottom: "16px",
    overflowX   : "auto",
    paddingBottom: "2px",
  },
  tabs: {
    display   : "flex",
    gap       : "4px",
    background: "#fff",
    border    : "1px solid #e8eef8",
    borderRadius: "12px",
    padding   : "6px",
    width     : "fit-content",
    boxShadow : "0 2px 10px rgba(15,76,117,0.06)",
  },
  tab: {
    display     : "flex",
    alignItems  : "center",
    gap         : "7px",
    padding     : "8px 16px",
    borderRadius: "8px",
    border      : "none",
    background  : "transparent",
    fontSize    : "0.875rem",
    fontWeight  : 500,
    color       : "#6b7280",
    cursor      : "pointer",
    fontFamily  : "'DM Sans', sans-serif",
    transition  : "all 0.2s",
    whiteSpace  : "nowrap",
  },
  tabActive: {
    background: "linear-gradient(135deg, #0f4c75, #1a6ea8)",
    color     : "#fff",
    fontWeight: 600,
  },
  tabCount: {
    background  : "#f1f5f9",
    color       : "#6b7280",
    borderRadius: "99px",
    padding     : "1px 8px",
    fontSize    : "0.75rem",
    fontWeight  : 700,
    minWidth    : "20px",
    textAlign   : "center",
  },
  tabCountActive: {
    background: "rgba(255,255,255,0.25)",
    color     : "#fff",
  },

  // Filters
  filtersWrap: {
    background   : "#fff",
    borderRadius : "14px",
    border       : "1px solid #e8eef8",
    padding      : "16px 20px",
    marginBottom : "16px",
    display      : "flex",
    flexDirection: "column",
    gap          : "12px",
    boxShadow    : "0 2px 10px rgba(15,76,117,0.05)",
  },
  searchWrap: {
    position : "relative",
    display  : "flex",
    alignItems: "center",
  },
  searchIcon: {
    position     : "absolute",
    left         : "13px",
    fontSize     : "0.9rem",
    pointerEvents: "none",
  },
  searchInput: {
    width       : "100%",
    padding     : "10px 36px",
    border      : "1.5px solid #e5e7eb",
    borderRadius: "10px",
    fontSize    : "0.875rem",
    color       : "#111827",
    background  : "#f9fafb",
    outline     : "none",
    fontFamily  : "'DM Sans', sans-serif",
    boxSizing   : "border-box",
  },
  clearBtn: {
    position : "absolute",
    right    : "12px",
    background: "transparent",
    border   : "none",
    color    : "#9ca3af",
    cursor   : "pointer",
    fontSize : "0.8rem",
    padding  : "4px",
  },
  filterRow: {
    display  : "flex",
    alignItems: "center",
    gap      : "10px",
    flexWrap : "wrap",
  },
  filterLabel: {
    fontSize     : "0.75rem",
    fontWeight   : 600,
    color        : "#6b7280",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    whiteSpace   : "nowrap",
  },
  filterBtns: {
    display : "flex",
    gap     : "6px",
    flexWrap: "wrap",
  },
  filterBtn: {
    padding     : "5px 12px",
    background  : "#f9fafb",
    border      : "1.5px solid #e5e7eb",
    borderRadius: "99px",
    fontSize    : "0.78rem",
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

  // Feedback
  errorBox: {
    background  : "#fff1f2",
    border      : "1px solid #fecdd3",
    color       : "#be123c",
    borderRadius: "10px",
    padding     : "12px 16px",
    fontSize    : "0.875rem",
    marginBottom: "14px",
  },
  successBox: {
    background  : "#f0fdf4",
    border      : "1px solid #bbf7d0",
    color       : "#16a34a",
    borderRadius: "10px",
    padding     : "12px 16px",
    fontSize    : "0.875rem",
    marginBottom: "14px",
  },

  resultsText: {
    fontSize    : "0.875rem",
    color       : "#6b7280",
    margin      : "0 0 16px",
  },

  // Bookings list
  bookingsList: {
    display      : "flex",
    flexDirection: "column",
    gap          : "16px",
  },

  // Empty state
  emptyState: {
    textAlign   : "center",
    padding     : "60px 24px",
    background  : "#fff",
    borderRadius: "20px",
    border      : "1px solid #e8eef8",
  },
  emptyIcon: {
    fontSize    : "3.5rem",
    display     : "block",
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
    fontSize  : "0.9rem",
    color     : "#9ca3af",
    margin    : "0 0 24px",
    lineHeight: 1.6,
    maxWidth  : "340px",
    marginLeft: "auto",
    marginRight: "auto",
  },
  emptyBtn: {
    padding     : "11px 24px",
    background  : "linear-gradient(135deg, #0f4c75, #1a6ea8)",
    color       : "#fff",
    border      : "none",
    borderRadius: "10px",
    fontSize    : "0.9rem",
    fontWeight  : 600,
    cursor      : "pointer",
    fontFamily  : "'DM Sans', sans-serif",
  },
};

export default MyBookingsPage;