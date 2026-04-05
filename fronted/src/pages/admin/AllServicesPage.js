import { useState } from "react";
import useServices from "../../hooks/useServices";
import ServiceCard  from "../../components/services/ServiceCard";
import StatusBadge  from "../../components/common/StatusBadge";
import Loader       from "../../components/common/Loader";

const CATEGORIES = ["ALL", "ELECTRICIAN", "PLUMBER", "TUTOR", "CLEANER"];
const STATUSES   = ["ALL", "ACTIVE", "INACTIVE"];

const AllServicesPage = () => {
  const {
    filteredServices,
    stats,
    loading,
    error,
    filterCategory,
    searchQuery,
    sortBy,
    setFilterCategory,
    setSearchQuery,
    setSortBy,
    deleteService,
    fetchServices,
  } = useServices();

  const [statusFilter, setStatusFilter] = useState("ALL");

  // Extra active/inactive filter on top of useServices filters
  const displayServices = filteredServices.filter((s) => {
    if (statusFilter === "ACTIVE")   return s.isActive  === true;
    if (statusFilter === "INACTIVE") return s.isActive  === false;
    return true;
  });

  if (loading) return <Loader />;

  return (
    <div style={s.page}>
      <div style={s.inner}>

        {/* ── Header ── */}
        <div style={s.header}>
          <div>
            <h1 style={s.title}>All Services</h1>
            <p style={s.subtitle}>
              View, search and deactivate services across all providers.
            </p>
          </div>
          <button style={s.refreshBtn} onClick={fetchServices}>
            🔄 Refresh
          </button>
        </div>

        {/* ── Stats Row ── */}
        <div style={s.statsRow}>
          {[
            { label: "Total",       value: stats.total,              color: "#0f4c75", bg: "#e0f2fe" },
            { label: "Active",      value: stats.active,             color: "#16a34a", bg: "#f0fdf4" },
            { label: "Inactive",    value: stats.inactive,           color: "#9ca3af", bg: "#f9fafb" },
            { label: "Electrician", value: stats.byCategory.ELECTRICIAN, color: "#f59e0b", bg: "#fffbeb" },
            { label: "Plumber",     value: stats.byCategory.PLUMBER, color: "#0284c7", bg: "#e0f2fe" },
            { label: "Tutor",       value: stats.byCategory.TUTOR,   color: "#7c3aed", bg: "#f5f3ff" },
            { label: "Cleaner",     value: stats.byCategory.CLEANER, color: "#16a34a", bg: "#f0fdf4" },
            { label: "Avg Price",   value: `₹${stats.avgPrice}`,     color: "#0f4c75", bg: "#e0f2fe" },
          ].map((stat) => (
            <div key={stat.label} style={s.statPill}>
              <span style={{ ...s.statPillVal, color: stat.color }}>
                {stat.value}
              </span>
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
              placeholder="Search by title, category, provider name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                style={s.clearSearch}
                onClick={() => setSearchQuery("")}
              >
                ✕
              </button>
            )}
          </div>

          <div style={s.filterRowsWrap}>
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
                      : `${getCategoryIcon(cat)} ${cat}`}
                  </button>
                ))}
              </div>
            </div>

            {/* Active / Inactive filter */}
            <div style={s.filterRow}>
              <span style={s.filterLabel}>Status:</span>
              <div style={s.filterBtns}>
                {STATUSES.map((st) => (
                  <button
                    key={st}
                    style={{
                      ...s.filterBtn,
                      ...(statusFilter === st ? s.filterBtnActive : {}),
                    }}
                    onClick={() => setStatusFilter(st)}
                  >
                    {st === "ALL" ? (
                      "All"
                    ) : (
                      <StatusBadge
                        status={st === "ACTIVE"}
                        type="active"
                        size="sm"
                      />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Sort */}
            <div style={s.filterRow}>
              <span style={s.filterLabel}>Sort:</span>
              <div style={s.filterBtns}>
                {[
                  { val: "newest",     label: "Newest"     },
                  { val: "price-low",  label: "Price ↑"    },
                  { val: "price-high", label: "Price ↓"    },
                ].map((opt) => (
                  <button
                    key={opt.val}
                    style={{
                      ...s.filterBtn,
                      ...(sortBy === opt.val ? s.filterBtnActive : {}),
                    }}
                    onClick={() => setSortBy(opt.val)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── Error ── */}
        {error && <div style={s.errorBox}>⚠ {error}</div>}

        {/* ── Results count ── */}
        <div style={s.resultsRow}>
          <p style={s.resultsText}>
            Showing <strong>{displayServices.length}</strong> services
          </p>
        </div>

        {/* ── Services Grid ── */}
        {displayServices.length === 0 ? (
          <div style={s.emptyState}>
            <span style={s.emptyIcon}>📭</span>
            <p style={s.emptyTitle}>No services found</p>
            <p style={s.emptyText}>
              Try adjusting your filters or search query.
            </p>
          </div>
        ) : (
          <div style={s.grid}>
            {displayServices.map((service) => (
              <ServiceCard
                key={service._id}
                service={service}
                onDelete={(id) => deleteService(id)}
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
    maxWidth: "1200px",
    margin  : "0 auto",
    padding : "40px 24px",
  },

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
    display     : "flex",
    gap         : "10px",
    flexWrap    : "wrap",
    marginBottom: "24px",
  },
  statPill: {
    background   : "#fff",
    border       : "1px solid #e8eef8",
    borderRadius : "12px",
    padding      : "12px 16px",
    display      : "flex",
    flexDirection: "column",
    alignItems   : "center",
    gap          : "3px",
    boxShadow    : "0 1px 8px rgba(15,76,117,0.06)",
    flex         : 1,
    minWidth     : "70px",
  },
  statPillVal: {
    fontFamily: "'Syne', sans-serif",
    fontSize  : "1.3rem",
    fontWeight: 800,
    lineHeight: 1,
  },
  statPillLabel: {
    fontSize     : "0.68rem",
    color        : "#9ca3af",
    fontWeight   : 500,
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    textAlign    : "center",
  },

  // Filters
  filtersWrap: {
    background   : "#fff",
    borderRadius : "16px",
    border       : "1px solid #e8eef8",
    padding      : "20px",
    marginBottom : "20px",
    display      : "flex",
    flexDirection: "column",
    gap          : "16px",
    boxShadow    : "0 2px 12px rgba(15,76,117,0.06)",
  },
  searchWrap: {
    position : "relative",
    display  : "flex",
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
    position : "absolute",
    right    : "12px",
    background: "transparent",
    border   : "none",
    color    : "#9ca3af",
    cursor   : "pointer",
    fontSize : "0.85rem",
    padding  : "4px",
  },
  filterRowsWrap: {
    display      : "flex",
    flexDirection: "column",
    gap          : "12px",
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
    minWidth     : "64px",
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
    display     : "flex",
    alignItems  : "center",
    gap         : "4px",
  },
  filterBtnActive: {
    background: "#e0f2fe",
    border    : "1.5px solid #0f4c75",
    color     : "#0f4c75",
    fontWeight: 600,
  },

  errorBox: {
    background  : "#fff1f2",
    border      : "1px solid #fecdd3",
    color       : "#be123c",
    borderRadius: "10px",
    padding     : "12px 16px",
    fontSize    : "0.875rem",
    marginBottom: "16px",
  },

  resultsRow: { marginBottom: "16px" },
  resultsText: {
    fontSize: "0.875rem",
    color   : "#6b7280",
    margin  : 0,
  },

  grid: {
    display            : "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
    gap                : "20px",
  },

  emptyState: {
    textAlign : "center",
    padding   : "60px 20px",
  },
  emptyIcon: {
    fontSize    : "3rem",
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
    fontSize: "0.9rem",
    color   : "#9ca3af",
    margin  : 0,
  },
};

export default AllServicesPage;