import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import useServices from "../../hooks/useServices";
import ServiceCard from "../../components/services/ServiceCard";
import Loader      from "../../components/common/Loader";

const CATEGORIES = ["ALL", "ELECTRICIAN", "PLUMBER", "TUTOR", "CLEANER"];

const CATEGORY_META = {
  ELECTRICIAN: { icon: "⚡", color: "#f59e0b", bg: "#fffbeb", border: "#fde68a", desc: "Wiring, repairs & installations" },
  PLUMBER    : { icon: "🔧", color: "#0284c7", bg: "#e0f2fe", border: "#bae6fd", desc: "Pipes, leaks & fittings"         },
  TUTOR      : { icon: "📚", color: "#7c3aed", bg: "#f5f3ff", border: "#ddd6fe", desc: "Academic & skill coaching"       },
  CLEANER    : { icon: "🧹", color: "#16a34a", bg: "#f0fdf4", border: "#bbf7d0", desc: "Home & office cleaning"          },
};

const SORT_OPTIONS = [
  { val: "newest",     label: "Newest First" },
  { val: "price-low",  label: "Price: Low → High" },
  { val: "price-high", label: "Price: High → Low" },
];

const HomePage = () => {
  const { user }   = useAuth();
  const navigate   = useNavigate();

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
  } = useServices();

  const [hoveredService, setHoveredService] = useState(null);

  const handleBook = (service) => {
    navigate(`/service/${service._id}`, { state: { service } });
  };

  if (loading) return <Loader />;

  return (
    <div style={s.page}>

      {/* ════════════════════════════════════════
          HERO SECTION
      ════════════════════════════════════════ */}
      <div style={s.hero}>
        {/* Background blobs */}
        <div style={s.heroBlob1} />
        <div style={s.heroBlob2} />

        <div style={s.heroInner}>
          {/* Greeting */}
          <div style={s.heroGreeting}>
            <span style={s.heroPill}>
              👋 Welcome back, {user?.name?.split(" ")[0]}
            </span>
          </div>

          <h1 style={s.heroTitle}>
            Find trusted services
            <span style={s.heroTitleAccent}> near you</span>
          </h1>

          <p style={s.heroSubtitle}>
            Book verified electricians, plumbers, tutors and cleaners —
            all in {user?.place || "your city"}.
          </p>

          {/* Hero search bar */}
          <div style={s.heroSearchWrap}>
            <span style={s.heroSearchIcon}>🔍</span>
            <input
              style={s.heroSearchInput}
              type="text"
              placeholder="Search for a service, e.g. 'pipe leak' or 'home wiring'..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
            />
            {searchQuery && (
              <button
                style={s.heroSearchClear}
                onClick={() => setSearchQuery("")}
              >
                ✕
              </button>
            )}
          </div>

          {/* Hero stats */}
          <div style={s.heroStats}>
            {[
              { val: stats.total,  label: "Services Available" },
              { val: stats.active, label: "Active Providers"   },
              { val: "4",          label: "Categories"          },
            ].map((stat) => (
              <div key={stat.label} style={s.heroStat}>
                <span style={s.heroStatVal}>{stat.val}</span>
                <span style={s.heroStatLabel}>{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={s.pageBody}>

        {/* ════════════════════════════════════════
            CATEGORY CARDS
        ════════════════════════════════════════ */}
        <section style={s.section}>
          <div style={s.sectionHeader}>
            <h2 style={s.sectionTitle}>Browse by Category</h2>
            <p style={s.sectionSubtitle}>
              What service are you looking for today?
            </p>
          </div>

          <div style={s.categoryGrid}>
            {Object.entries(CATEGORY_META).map(([key, meta]) => {
              const isSelected = filterCategory === key;
              return (
                <button
                  key={key}
                  style={{
                    ...s.categoryCard,
                    borderColor: isSelected ? meta.color : "#e8eef8",
                    background : isSelected ? meta.bg    : "#fff",
                    transform  : isSelected ? "translateY(-3px)" : "none",
                    boxShadow  : isSelected
                      ? `0 8px 24px ${meta.color}30`
                      : "0 2px 12px rgba(15,76,117,0.07)",
                  }}
                  onClick={() =>
                    setFilterCategory(isSelected ? "ALL" : key)
                  }
                >
                  <div
                    style={{
                      ...s.categoryIconWrap,
                      background: isSelected ? meta.color : meta.bg,
                    }}
                  >
                    <span style={s.categoryIcon}>{meta.icon}</span>
                  </div>
                  <p
                    style={{
                      ...s.categoryName,
                      color: isSelected ? meta.color : "#111827",
                    }}
                  >
                    {key.charAt(0) + key.slice(1).toLowerCase()}
                  </p>
                  <p style={s.categoryDesc}>{meta.desc}</p>
                  <span
                    style={{
                      ...s.categoryCount,
                      color     : meta.color,
                      background: meta.bg,
                      border    : `1px solid ${meta.border}`,
                    }}
                  >
                    {stats.byCategory?.[key] || 0} available
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* ════════════════════════════════════════
            SERVICES SECTION
        ════════════════════════════════════════ */}
        <section style={s.section}>

          {/* Section header + filters */}
          <div style={s.servicesHeader}>
            <div>
              <h2 style={s.sectionTitle}>
                {filterCategory === "ALL"
                  ? "All Services"
                  : `${filterCategory.charAt(0) + filterCategory.slice(1).toLowerCase()} Services`}
              </h2>
              <p style={s.sectionSubtitle}>
                {filteredServices.length} service
                {filteredServices.length !== 1 ? "s" : ""} found
                {searchQuery && ` for "${searchQuery}"`}
                {filterCategory !== "ALL" && ` in ${filterCategory}`}
              </p>
            </div>

            {/* Sort dropdown */}
            <div style={s.sortWrap}>
              <label style={s.sortLabel}>Sort by:</label>
              <select
                style={s.sortSelect}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.val} value={opt.val}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Active filters row */}
          {(filterCategory !== "ALL" || searchQuery) && (
            <div style={s.activeFilters}>
              <span style={s.activeFiltersLabel}>Active filters:</span>
              {filterCategory !== "ALL" && (
                <span style={s.filterChip}>
                  {CATEGORY_META[filterCategory]?.icon} {filterCategory}
                  <button
                    style={s.chipRemove}
                    onClick={() => setFilterCategory("ALL")}
                  >
                    ✕
                  </button>
                </span>
              )}
              {searchQuery && (
                <span style={s.filterChip}>
                  🔍 "{searchQuery}"
                  <button
                    style={s.chipRemove}
                    onClick={() => setSearchQuery("")}
                  >
                    ✕
                  </button>
                </span>
              )}
              <button
                style={s.clearAllBtn}
                onClick={() => {
                  setFilterCategory("ALL");
                  setSearchQuery("");
                }}
              >
                Clear all
              </button>
            </div>
          )}

          {/* Error */}
          {error && (
            <div style={s.errorBox}>⚠ {error}</div>
          )}

          {/* Services grid */}
          {filteredServices.length === 0 ? (
            <div style={s.emptyState}>
              <span style={s.emptyIcon}>🔍</span>
              <p style={s.emptyTitle}>No services found</p>
              <p style={s.emptyText}>
                {searchQuery
                  ? `No results for "${searchQuery}". Try a different search.`
                  : "No services available in this category yet."}
              </p>
              <button
                style={s.emptyBtn}
                onClick={() => {
                  setFilterCategory("ALL");
                  setSearchQuery("");
                }}
              >
                View All Services
              </button>
            </div>
          ) : (
            <div style={s.servicesGrid}>
              {filteredServices.map((service) => (
                <div
                  key={service._id}
                  style={{
                    transform : hoveredService === service._id
                      ? "translateY(-4px)"
                      : "none",
                    transition: "transform 0.2s",
                  }}
                  onMouseEnter={() => setHoveredService(service._id)}
                  onMouseLeave={() => setHoveredService(null)}
                >
                  <ServiceCard
                    service={service}
                    showBookButton={true}
                    onBook={handleBook}
                  />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* ════════════════════════════════════════
            HOW IT WORKS SECTION
        ════════════════════════════════════════ */}
        <section style={s.howItWorks}>
          <div style={s.howInner}>
            <div style={s.sectionHeader}>
              <h2 style={{ ...s.sectionTitle, color: "#f0f4ff" }}>
                How ServeHub Works
              </h2>
              <p style={{ ...s.sectionSubtitle, color: "rgba(240,244,255,0.6)" }}>
                Get quality service in 3 simple steps
              </p>
            </div>

            <div style={s.stepsGrid}>
              {[
                {
                  step : "01",
                  icon : "🔍",
                  title: "Browse Services",
                  desc : "Search and filter from verified providers in your city across 4 categories.",
                },
                {
                  step : "02",
                  icon : "📅",
                  title: "Book a Slot",
                  desc : "Choose your date and time slot. Instant confirmation from the provider.",
                },
                {
                  step : "03",
                  icon : "✅",
                  title: "Get It Done",
                  desc : "The provider shows up and completes the job. Pay per hour, no surprises.",
                },
              ].map((item) => (
                <div key={item.step} style={s.stepCard}>
                  <div style={s.stepNumber}>{item.step}</div>
                  <div style={s.stepIconWrap}>
                    <span style={s.stepIcon}>{item.icon}</span>
                  </div>
                  <h3 style={s.stepTitle}>{item.title}</h3>
                  <p style={s.stepDesc}>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

      </div>
    </div>
  );
};

// ── Styles ──
const s = {
  page: {
    minHeight : "100vh",
    background: "#f8faff",
    fontFamily: "'DM Sans', sans-serif",
  },

  // ── Hero ──
  hero: {
    background    : "linear-gradient(135deg, #0a0f1e 0%, #0f4c75 55%, #1a6ea8 100%)",
    padding       : "64px 24px 72px",
    position      : "relative",
    overflow      : "hidden",
  },
  heroBlob1: {
    position    : "absolute",
    top         : "-80px",
    right       : "-80px",
    width       : "400px",
    height      : "400px",
    borderRadius: "50%",
    background  : "rgba(244,162,97,0.08)",
    filter      : "blur(60px)",
    pointerEvents: "none",
  },
  heroBlob2: {
    position    : "absolute",
    bottom      : "-100px",
    left        : "-60px",
    width       : "350px",
    height      : "350px",
    borderRadius: "50%",
    background  : "rgba(15,76,117,0.3)",
    filter      : "blur(70px)",
    pointerEvents: "none",
  },
  heroInner: {
    maxWidth : "760px",
    margin   : "0 auto",
    textAlign: "center",
    position : "relative",
    zIndex   : 1,
  },
  heroGreeting: {
    marginBottom: "20px",
  },
  heroPill: {
    display      : "inline-block",
    background   : "rgba(255,255,255,0.1)",
    border       : "1px solid rgba(255,255,255,0.2)",
    borderRadius : "99px",
    padding      : "8px 20px",
    fontSize     : "0.875rem",
    color        : "rgba(240,244,255,0.85)",
    fontWeight   : 500,
    backdropFilter: "blur(10px)",
  },
  heroTitle: {
    fontFamily  : "'Syne', sans-serif",
    fontSize    : "clamp(2rem, 5vw, 3.2rem)",
    fontWeight  : 800,
    color       : "#f0f4ff",
    margin      : "0 0 16px",
    lineHeight  : 1.15,
    letterSpacing: "-0.01em",
  },
  heroTitleAccent: {
    color: "#f4a261",
  },
  heroSubtitle: {
    fontSize  : "1.05rem",
    color     : "rgba(240,244,255,0.65)",
    lineHeight: 1.7,
    margin    : "0 0 36px",
    maxWidth  : "540px",
    marginLeft: "auto",
    marginRight: "auto",
  },

  // Hero search
  heroSearchWrap: {
    position     : "relative",
    maxWidth     : "600px",
    margin       : "0 auto 36px",
    display      : "flex",
    alignItems   : "center",
  },
  heroSearchIcon: {
    position     : "absolute",
    left         : "18px",
    fontSize     : "1.1rem",
    pointerEvents: "none",
    zIndex       : 1,
  },
  heroSearchInput: {
    width        : "100%",
    padding      : "16px 48px",
    borderRadius : "14px",
    border       : "2px solid rgba(255,255,255,0.15)",
    background   : "rgba(255,255,255,0.12)",
    backdropFilter: "blur(12px)",
    color        : "#f0f4ff",
    fontSize     : "1rem",
    outline      : "none",
    fontFamily   : "'DM Sans', sans-serif",
    boxSizing    : "border-box",
    transition   : "border 0.2s",
  },
  heroSearchClear: {
    position  : "absolute",
    right     : "16px",
    background: "transparent",
    border    : "none",
    color     : "rgba(240,244,255,0.5)",
    cursor    : "pointer",
    fontSize  : "0.9rem",
    padding   : "4px",
  },

  // Hero stats
  heroStats: {
    display        : "flex",
    justifyContent : "center",
    gap            : "40px",
    flexWrap       : "wrap",
  },
  heroStat: {
    display      : "flex",
    flexDirection: "column",
    alignItems   : "center",
    gap          : "3px",
  },
  heroStatVal: {
    fontFamily: "'Syne', sans-serif",
    fontSize  : "1.8rem",
    fontWeight: 800,
    color     : "#f4a261",
  },
  heroStatLabel: {
    fontSize : "0.8rem",
    color    : "rgba(240,244,255,0.55)",
    fontWeight: 500,
  },

  // ── Page body ──
  pageBody: {
    maxWidth: "1200px",
    margin  : "0 auto",
    padding : "0 24px 60px",
  },

  section: {
    marginTop: "56px",
  },
  sectionHeader: {
    marginBottom: "28px",
  },
  sectionTitle: {
    fontFamily: "'Syne', sans-serif",
    fontSize  : "1.6rem",
    fontWeight: 800,
    color     : "#0a0f1e",
    margin    : "0 0 6px",
  },
  sectionSubtitle: {
    fontSize: "0.95rem",
    color   : "#6b7280",
    margin  : 0,
  },

  // ── Category grid ──
  categoryGrid: {
    display            : "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
    gap                : "16px",
  },
  categoryCard: {
    display      : "flex",
    flexDirection: "column",
    alignItems   : "flex-start",
    gap          : "10px",
    padding      : "20px",
    borderRadius : "16px",
    border       : "1.5px solid",
    cursor       : "pointer",
    textAlign    : "left",
    transition   : "all 0.25s",
    fontFamily   : "'DM Sans', sans-serif",
  },
  categoryIconWrap: {
    width         : "44px",
    height        : "44px",
    borderRadius  : "12px",
    display       : "flex",
    alignItems    : "center",
    justifyContent: "center",
    transition    : "background 0.2s",
  },
  categoryIcon: {
    fontSize: "1.3rem",
  },
  categoryName: {
    fontFamily: "'Syne', sans-serif",
    fontSize  : "1rem",
    fontWeight: 700,
    margin    : 0,
    transition: "color 0.2s",
  },
  categoryDesc: {
    fontSize  : "0.8rem",
    color     : "#9ca3af",
    margin    : 0,
    lineHeight: 1.5,
  },
  categoryCount: {
    fontSize    : "0.72rem",
    fontWeight  : 700,
    borderRadius: "99px",
    padding     : "3px 10px",
    marginTop   : "4px",
  },

  // ── Services section ──
  servicesHeader: {
    display       : "flex",
    justifyContent: "space-between",
    alignItems    : "flex-end",
    marginBottom  : "16px",
    flexWrap      : "wrap",
    gap           : "16px",
  },
  sortWrap: {
    display  : "flex",
    alignItems: "center",
    gap      : "10px",
  },
  sortLabel: {
    fontSize : "0.82rem",
    fontWeight: 600,
    color    : "#6b7280",
  },
  sortSelect: {
    padding     : "8px 14px",
    border      : "1.5px solid #e5e7eb",
    borderRadius: "10px",
    fontSize    : "0.875rem",
    color       : "#374151",
    background  : "#fff",
    cursor      : "pointer",
    fontFamily  : "'DM Sans', sans-serif",
    outline     : "none",
  },

  // Active filters
  activeFilters: {
    display    : "flex",
    alignItems : "center",
    gap        : "10px",
    flexWrap   : "wrap",
    marginBottom: "20px",
    padding    : "12px 16px",
    background : "#f0f9ff",
    borderRadius: "10px",
    border     : "1px solid #bae6fd",
  },
  activeFiltersLabel: {
    fontSize : "0.78rem",
    fontWeight: 600,
    color    : "#6b7280",
  },
  filterChip: {
    display    : "flex",
    alignItems : "center",
    gap        : "6px",
    padding    : "4px 10px",
    background : "#fff",
    border     : "1px solid #bae6fd",
    borderRadius: "99px",
    fontSize   : "0.78rem",
    fontWeight : 600,
    color      : "#0284c7",
  },
  chipRemove: {
    background: "transparent",
    border    : "none",
    color     : "#9ca3af",
    cursor    : "pointer",
    fontSize  : "0.7rem",
    padding   : "0 2px",
    lineHeight: 1,
  },
  clearAllBtn: {
    background    : "transparent",
    border        : "none",
    color         : "#dc2626",
    fontSize      : "0.78rem",
    fontWeight    : 600,
    cursor        : "pointer",
    fontFamily    : "'DM Sans', sans-serif",
    marginLeft    : "auto",
    textDecoration: "underline",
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

  servicesGrid: {
    display            : "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
    gap                : "20px",
  },

  // ── Empty state ──
  emptyState: {
    textAlign   : "center",
    padding     : "64px 20px",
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
    fontSize  : "1.3rem",
    fontWeight: 700,
    color     : "#374151",
    margin    : "0 0 8px",
  },
  emptyText: {
    fontSize  : "0.9rem",
    color     : "#9ca3af",
    margin    : "0 0 24px",
    lineHeight: 1.6,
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

  // ── How it works ──
  howItWorks: {
    marginTop   : "56px",
    borderRadius: "24px",
    overflow    : "hidden",
    background  : "linear-gradient(135deg, #0a0f1e 0%, #0f4c75 60%, #1a6ea8 100%)",
  },
  howInner: {
    padding : "56px 40px",
    position: "relative",
  },
  stepsGrid: {
    display            : "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap                : "24px",
    marginTop          : "32px",
  },
  stepCard: {
    background  : "rgba(255,255,255,0.06)",
    border      : "1px solid rgba(255,255,255,0.1)",
    borderRadius: "16px",
    padding     : "28px 24px",
    backdropFilter: "blur(10px)",
  },
  stepNumber: {
    fontFamily   : "'Syne', sans-serif",
    fontSize     : "0.75rem",
    fontWeight   : 800,
    color        : "#f4a261",
    letterSpacing: "0.1em",
    marginBottom : "14px",
  },
  stepIconWrap: {
    width        : "44px",
    height       : "44px",
    borderRadius : "12px",
    background   : "rgba(255,255,255,0.1)",
    display      : "flex",
    alignItems   : "center",
    justifyContent: "center",
    marginBottom : "14px",
  },
  stepIcon: { fontSize: "1.3rem" },
  stepTitle: {
    fontFamily: "'Syne', sans-serif",
    fontSize  : "1rem",
    fontWeight: 700,
    color     : "#f0f4ff",
    margin    : "0 0 8px",
  },
  stepDesc: {
    fontSize  : "0.85rem",
    color     : "rgba(240,244,255,0.55)",
    lineHeight: 1.65,
    margin    : 0,
  },
};

export default HomePage;