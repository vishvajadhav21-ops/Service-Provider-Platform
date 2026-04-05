import { useState } from "react";
import useServices  from "../../hooks/useServices";
import ServiceCard  from "../../components/services/ServiceCard";
import ServiceForm  from "../../components/services/ServiceForm";
import StatusBadge  from "../../components/common/StatusBadge";
import Loader       from "../../components/common/Loader";

const CATEGORIES = ["ALL", "ELECTRICIAN", "PLUMBER", "TUTOR", "CLEANER"];

const CATEGORY_META = {
  ELECTRICIAN: { icon: "⚡", color: "#f59e0b", bg: "#fffbeb" },
  PLUMBER    : { icon: "🔧", color: "#0284c7", bg: "#e0f2fe" },
  TUTOR      : { icon: "📚", color: "#7c3aed", bg: "#f5f3ff" },
  CLEANER    : { icon: "🧹", color: "#16a34a", bg: "#f0fdf4" },
};

const MyServicesPage = () => {
  const {
    services,
    filteredServices,
    stats,
    loading,
    error,
    success,
    filterCategory,
    searchQuery,
    sortBy,
    setFilterCategory,
    setSearchQuery,
    setSortBy,
    createService,
    updateService,
    deleteService,
    clearMessages,
  } = useServices();

  // UI state
  const [showForm,    setShowForm]    = useState(false);
  const [editService, setEditService] = useState(null); // null = create mode
  const [view,        setView]        = useState("grid"); // "grid" | "list"

  // ── Open create form ──
  const handleOpenCreate = () => {
    setEditService(null);
    setShowForm(true);
    clearMessages();
  };

  // ── Open edit form ──
  const handleOpenEdit = (service) => {
    setEditService(service);
    setShowForm(true);
    clearMessages();
  };

  // ── Close form ──
  const handleCloseForm = () => {
    setShowForm(false);
    setEditService(null);
    clearMessages();
  };

  // ── On create success ──
  const handleCreateSuccess = async (formData) => {
    const result = await createService(formData);
    if (result.success) {
      setShowForm(false);
      setEditService(null);
    }
  };

  // ── On edit success ──
  const handleEditSuccess = async (formData) => {
    const result = await updateService(editService._id, formData);
    if (result.success) {
      setShowForm(false);
      setEditService(null);
    }
  };

  // ── On delete ──
  const handleDelete = async (serviceId) => {
    await deleteService(serviceId);
  };

  if (loading && services.length === 0) return <Loader />;

  return (
    <div style={s.page}>
      <div style={s.inner}>

        {/* ════════════════════════════════════════
            HEADER
        ════════════════════════════════════════ */}
        <div style={s.header}>
          <div>
            <h1 style={s.title}>My Services</h1>
            <p style={s.subtitle}>
              Manage your listed services — create, edit or deactivate.
            </p>
          </div>
          <button style={s.addBtn} onClick={handleOpenCreate}>
            + Add New Service
          </button>
        </div>

        {/* ════════════════════════════════════════
            STATS ROW
        ════════════════════════════════════════ */}
        <div style={s.statsRow}>
          <div style={s.statCard}>
            <div style={{ ...s.statIconWrap, background: "#e0f2fe" }}>
              <span style={s.statIcon}>📦</span>
            </div>
            <div>
              <p style={s.statLabel}>Total Services</p>
              <p style={{ ...s.statValue, color: "#0f4c75" }}>
                {stats.total}
              </p>
            </div>
          </div>

          <div style={s.statCard}>
            <div style={{ ...s.statIconWrap, background: "#f0fdf4" }}>
              <span style={s.statIcon}>✅</span>
            </div>
            <div>
              <p style={s.statLabel}>Active</p>
              <p style={{ ...s.statValue, color: "#16a34a" }}>
                {stats.active}
              </p>
            </div>
          </div>

          <div style={s.statCard}>
            <div style={{ ...s.statIconWrap, background: "#f9fafb" }}>
              <span style={s.statIcon}>⏸</span>
            </div>
            <div>
              <p style={s.statLabel}>Inactive</p>
              <p style={{ ...s.statValue, color: "#9ca3af" }}>
                {stats.inactive}
              </p>
            </div>
          </div>

          <div style={s.statCard}>
            <div style={{ ...s.statIconWrap, background: "#f0fdf4" }}>
              <span style={s.statIcon}>💰</span>
            </div>
            <div>
              <p style={s.statLabel}>Avg Price/hr</p>
              <p style={{ ...s.statValue, color: "#16a34a" }}>
                ₹{stats.avgPrice}
              </p>
            </div>
          </div>

          {/* Category breakdown */}
          {Object.entries(CATEGORY_META).map(([cat, meta]) => (
            <div key={cat} style={s.statCard}>
              <div style={{ ...s.statIconWrap, background: meta.bg }}>
                <span style={s.statIcon}>{meta.icon}</span>
              </div>
              <div>
                <p style={s.statLabel}>
                  {cat.charAt(0) + cat.slice(1).toLowerCase()}
                </p>
                <p style={{ ...s.statValue, color: meta.color }}>
                  {stats.byCategory[cat]}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* ════════════════════════════════════════
            CREATE / EDIT FORM (inline slide-in)
        ════════════════════════════════════════ */}
        {showForm && (
          <div style={s.formSection}>
            <ServiceForm
              service={editService}
              onSuccess={editService ? handleEditSuccess : handleCreateSuccess}
              onCancel={handleCloseForm}
            />
          </div>
        )}

        {/* ════════════════════════════════════════
            FEEDBACK
        ════════════════════════════════════════ */}
        {error   && !showForm && (
          <div style={s.errorBox}>⚠ {error}</div>
        )}
        {success && !showForm && (
          <div style={s.successBox}>✅ {success}</div>
        )}

        {/* ════════════════════════════════════════
            FILTERS + VIEW TOGGLE
        ════════════════════════════════════════ */}
        <div style={s.filtersWrap}>

          {/* Search */}
          <div style={s.searchWrap}>
            <span style={s.searchIcon}>🔍</span>
            <input
              style={s.searchInput}
              type="text"
              placeholder="Search your services..."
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

          <div style={s.filterControlsRow}>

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
                      : `${CATEGORY_META[cat]?.icon} ${cat.charAt(0) + cat.slice(1).toLowerCase()}`}
                  </button>
                ))}
              </div>
            </div>

            {/* Sort + View toggle */}
            <div style={s.rightControls}>
              <select
                style={s.sortSelect}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="newest">Newest First</option>
                <option value="price-low">Price: Low → High</option>
                <option value="price-high">Price: High → Low</option>
              </select>

              {/* Grid / List toggle */}
              <div style={s.viewToggle}>
                <button
                  style={{
                    ...s.viewBtn,
                    ...(view === "grid" ? s.viewBtnActive : {}),
                  }}
                  onClick={() => setView("grid")}
                  title="Grid view"
                >
                  ⊞
                </button>
                <button
                  style={{
                    ...s.viewBtn,
                    ...(view === "list" ? s.viewBtnActive : {}),
                  }}
                  onClick={() => setView("list")}
                  title="List view"
                >
                  ☰
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════
            RESULTS COUNT
        ════════════════════════════════════════ */}
        <div style={s.resultsRow}>
          <p style={s.resultsText}>
            {filteredServices.length === 0
              ? "No services found"
              : `${filteredServices.length} service${filteredServices.length !== 1 ? "s" : ""}`}
            {filterCategory !== "ALL" && ` in ${filterCategory}`}
            {searchQuery && ` matching "${searchQuery}"`}
          </p>

          {(filterCategory !== "ALL" || searchQuery) && (
            <button
              style={s.clearFiltersBtn}
              onClick={() => {
                setFilterCategory("ALL");
                setSearchQuery("");
              }}
            >
              Clear filters
            </button>
          )}
        </div>

        {/* ════════════════════════════════════════
            SERVICES — GRID VIEW
        ════════════════════════════════════════ */}
        {filteredServices.length === 0 ? (
          <div style={s.emptyState}>
            <span style={s.emptyIcon}>
              {services.length === 0 ? "🛠" : "🔍"}
            </span>
            <p style={s.emptyTitle}>
              {services.length === 0
                ? "No services yet"
                : "No services found"}
            </p>
            <p style={s.emptyText}>
              {services.length === 0
                ? "Start by adding your first service so customers can find and book you."
                : "Try adjusting your search or filters."}
            </p>
            {services.length === 0 ? (
              <button style={s.emptyBtn} onClick={handleOpenCreate}>
                + Add Your First Service
              </button>
            ) : (
              <button
                style={s.emptyBtnOutline}
                onClick={() => {
                  setFilterCategory("ALL");
                  setSearchQuery("");
                }}
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : view === "grid" ? (
          /* ── Grid View ── */
          <div style={s.servicesGrid}>
            {filteredServices.map((service) => (
              <ServiceCard
                key={service._id}
                service={service}
                onEdit={handleOpenEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        ) : (
          /* ── List View ── */
          <div style={s.servicesList}>
            {filteredServices.map((service) => (
              <ServiceListRow
                key={service._id}
                service={service}
                onEdit={handleOpenEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}

      </div>
    </div>
  );
};

// ════════════════════════════════════════
// SERVICE LIST ROW (list view only)
// ════════════════════════════════════════
const ServiceListRow = ({ service, onEdit, onDelete }) => {
  const [deleting, setDeleting] = useState(false);

  const meta     = CATEGORY_META[service.category] || {};
  const handleDel = async () => {
    if (!window.confirm(`Deactivate "${service.title}"?`)) return;
    setDeleting(true);
    await onDelete(service._id);
    setDeleting(false);
  };

  return (
    <div style={ls.row}>

      {/* Category color stripe */}
      <div style={{
        ...ls.stripe,
        background: meta.color || "#e5e7eb",
      }} />

      {/* Icon */}
      <div style={{ ...ls.iconWrap, background: meta.bg }}>
        <span style={ls.icon}>{meta.icon || "🛠"}</span>
      </div>

      {/* Info */}
      <div style={ls.info}>
        <div style={ls.infoTop}>
          <h3 style={ls.title}>{service.title}</h3>
          <StatusBadge
            status={service.isActive}
            type="active"
            size="sm"
          />
        </div>
        {service.description && (
          <p style={ls.desc}>{service.description}</p>
        )}
        <div style={ls.meta}>
          <span style={{ ...ls.catBadge, color: meta.color, background: meta.bg }}>
            {meta.icon} {service.category}
          </span>
          <span style={ls.metaDot}>·</span>
          <span style={ls.metaItem}>
            ₹{service.pricePerHour}/hr
          </span>
          <span style={ls.metaDot}>·</span>
          <span style={ls.metaItem}>
            Added {new Date(service.createdAt).toLocaleDateString("en-IN", {
              day: "numeric", month: "short", year: "numeric",
            })}
          </span>
        </div>
      </div>

      {/* Price */}
      <div style={ls.priceWrap}>
        <span style={ls.price}>₹{service.pricePerHour}</span>
        <span style={ls.priceLabel}>/hr</span>
      </div>

      {/* Actions */}
      <div style={ls.actions}>
        <button style={ls.editBtn} onClick={() => onEdit(service)}>
          ✏ Edit
        </button>
        <button
          style={deleting
            ? { ...ls.deleteBtn, opacity: 0.6, cursor: "not-allowed" }
            : ls.deleteBtn}
          onClick={handleDel}
          disabled={deleting}
        >
          {deleting ? "..." : "🗑"}
        </button>
      </div>

    </div>
  );
};

// ── List row styles ──
const ls = {
  row: {
    background  : "#fff",
    borderRadius: "14px",
    border      : "1px solid #e8eef8",
    display     : "flex",
    alignItems  : "center",
    gap         : "16px",
    overflow    : "hidden",
    boxShadow   : "0 2px 10px rgba(15,76,117,0.06)",
    transition  : "box-shadow 0.2s",
    position    : "relative",
  },
  stripe: {
    width    : "4px",
    alignSelf: "stretch",
    flexShrink: 0,
  },
  iconWrap: {
    width         : "44px",
    height        : "44px",
    borderRadius  : "12px",
    display       : "flex",
    alignItems    : "center",
    justifyContent: "center",
    flexShrink    : 0,
    marginLeft    : "4px",
  },
  icon: { fontSize: "1.2rem" },
  info: {
    flex   : 1,
    minWidth: 0,
    padding: "14px 0",
  },
  infoTop: {
    display  : "flex",
    alignItems: "center",
    gap      : "10px",
    marginBottom: "4px",
  },
  title: {
    fontFamily  : "'Syne', sans-serif",
    fontSize    : "0.95rem",
    fontWeight  : 700,
    color       : "#0a0f1e",
    margin      : 0,
    whiteSpace  : "nowrap",
    overflow    : "hidden",
    textOverflow: "ellipsis",
  },
  desc: {
    fontSize    : "0.8rem",
    color       : "#6b7280",
    margin      : "0 0 6px",
    whiteSpace  : "nowrap",
    overflow    : "hidden",
    textOverflow: "ellipsis",
  },
  meta: {
    display  : "flex",
    alignItems: "center",
    gap      : "6px",
    flexWrap : "wrap",
  },
  catBadge: {
    fontSize    : "0.7rem",
    fontWeight  : 700,
    borderRadius: "99px",
    padding     : "2px 8px",
    textTransform: "uppercase",
    letterSpacing: "0.04em",
  },
  metaDot: {
    color   : "#d1d5db",
    fontSize: "0.8rem",
  },
  metaItem: {
    fontSize: "0.75rem",
    color   : "#9ca3af",
  },
  priceWrap: {
    display  : "flex",
    alignItems: "baseline",
    gap      : "2px",
    flexShrink: 0,
  },
  price: {
    fontFamily: "'Syne', sans-serif",
    fontSize  : "1.2rem",
    fontWeight: 800,
    color     : "#0f4c75",
  },
  priceLabel: {
    fontSize: "0.75rem",
    color   : "#9ca3af",
  },
  actions: {
    display  : "flex",
    gap      : "8px",
    padding  : "14px 16px 14px 0",
    flexShrink: 0,
  },
  editBtn: {
    padding     : "8px 16px",
    background  : "#e0f2fe",
    color       : "#0284c7",
    border      : "1px solid #bae6fd",
    borderRadius: "8px",
    fontSize    : "0.8rem",
    fontWeight  : 600,
    cursor      : "pointer",
    fontFamily  : "'DM Sans', sans-serif",
  },
  deleteBtn: {
    padding     : "8px 12px",
    background  : "#fff1f2",
    color       : "#dc2626",
    border      : "1px solid #fecdd3",
    borderRadius: "8px",
    fontSize    : "0.85rem",
    cursor      : "pointer",
    fontFamily  : "'DM Sans', sans-serif",
  },
};

// ── Page styles ──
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
  addBtn: {
    padding     : "12px 24px",
    background  : "linear-gradient(135deg, #0f4c75, #1a6ea8)",
    color       : "#fff",
    border      : "none",
    borderRadius: "12px",
    fontSize    : "0.95rem",
    fontWeight  : 700,
    cursor      : "pointer",
    fontFamily  : "'DM Sans', sans-serif",
    boxShadow   : "0 4px 14px rgba(15,76,117,0.3)",
    transition  : "opacity 0.2s",
  },

  // Stats
  statsRow: {
    display            : "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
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
    fontSize     : "0.72rem",
    color        : "#9ca3af",
    margin       : "0 0 3px",
    fontWeight   : 500,
    textTransform: "uppercase",
    letterSpacing: "0.04em",
  },
  statValue: {
    fontFamily: "'Syne', sans-serif",
    fontSize  : "1.3rem",
    fontWeight: 800,
    margin    : 0,
    lineHeight: 1,
  },

  // Form section
  formSection: {
    marginBottom: "28px",
    animation   : "fadeUp 0.25s ease both",
  },

  // Feedback
  errorBox: {
    background  : "#fff1f2",
    border      : "1px solid #fecdd3",
    color       : "#be123c",
    borderRadius: "10px",
    padding     : "12px 16px",
    fontSize    : "0.875rem",
    marginBottom: "16px",
  },
  successBox: {
    background  : "#f0fdf4",
    border      : "1px solid #bbf7d0",
    color       : "#16a34a",
    borderRadius: "10px",
    padding     : "12px 16px",
    fontSize    : "0.875rem",
    marginBottom: "16px",
  },

  // Filters
  filtersWrap: {
    background   : "#fff",
    borderRadius : "16px",
    border       : "1px solid #e8eef8",
    padding      : "18px 20px",
    marginBottom : "16px",
    display      : "flex",
    flexDirection: "column",
    gap          : "14px",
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
    padding     : "11px 36px",
    border      : "1.5px solid #e5e7eb",
    borderRadius: "10px",
    fontSize    : "0.9rem",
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
  filterControlsRow: {
    display       : "flex",
    justifyContent: "space-between",
    alignItems    : "center",
    flexWrap      : "wrap",
    gap           : "12px",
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
    padding     : "6px 12px",
    background  : "#f9fafb",
    border      : "1.5px solid #e5e7eb",
    borderRadius: "99px",
    fontSize    : "0.78rem",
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
  rightControls: {
    display  : "flex",
    alignItems: "center",
    gap      : "10px",
  },
  sortSelect: {
    padding     : "8px 12px",
    border      : "1.5px solid #e5e7eb",
    borderRadius: "10px",
    fontSize    : "0.82rem",
    color       : "#374151",
    background  : "#fff",
    cursor      : "pointer",
    fontFamily  : "'DM Sans', sans-serif",
    outline     : "none",
  },
  viewToggle: {
    display     : "flex",
    background  : "#f1f5f9",
    borderRadius: "8px",
    padding     : "3px",
    gap         : "2px",
  },
  viewBtn: {
    width       : "32px",
    height      : "32px",
    background  : "transparent",
    border      : "none",
    borderRadius: "6px",
    cursor      : "pointer",
    fontSize    : "1rem",
    color       : "#9ca3af",
    display     : "flex",
    alignItems  : "center",
    justifyContent: "center",
    transition  : "all 0.15s",
  },
  viewBtnActive: {
    background: "#fff",
    color     : "#0f4c75",
    boxShadow : "0 1px 4px rgba(0,0,0,0.08)",
  },

  // Results row
  resultsRow: {
    display       : "flex",
    justifyContent: "space-between",
    alignItems    : "center",
    marginBottom  : "16px",
  },
  resultsText: {
    fontSize: "0.875rem",
    color   : "#6b7280",
    margin  : 0,
  },
  clearFiltersBtn: {
    background    : "transparent",
    border        : "none",
    color         : "#dc2626",
    fontSize      : "0.8rem",
    fontWeight    : 600,
    cursor        : "pointer",
    fontFamily    : "'DM Sans', sans-serif",
    textDecoration: "underline",
  },

  // Services grid
  servicesGrid: {
    display            : "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
    gap                : "20px",
  },

  // Services list
  servicesList: {
    display      : "flex",
    flexDirection: "column",
    gap          : "10px",
  },

  // Empty state
  emptyState: {
    textAlign   : "center",
    padding     : "64px 24px",
    background  : "#fff",
    borderRadius: "20px",
    border      : "1px solid #e8eef8",
    boxShadow   : "0 2px 12px rgba(15,76,117,0.06)",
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
    lineHeight: 1.6,
    margin    : "0 0 24px",
    maxWidth  : "360px",
    marginLeft: "auto",
    marginRight: "auto",
  },
  emptyBtn: {
    padding     : "12px 28px",
    background  : "linear-gradient(135deg, #0f4c75, #1a6ea8)",
    color       : "#fff",
    border      : "none",
    borderRadius: "10px",
    fontSize    : "0.9rem",
    fontWeight  : 600,
    cursor      : "pointer",
    fontFamily  : "'DM Sans', sans-serif",
  },
  emptyBtnOutline: {
    padding     : "12px 28px",
    background  : "transparent",
    color       : "#0f4c75",
    border      : "1.5px solid #0f4c75",
    borderRadius: "10px",
    fontSize    : "0.9rem",
    fontWeight  : 600,
    cursor      : "pointer",
    fontFamily  : "'DM Sans', sans-serif",
  },
};

export default MyServicesPage;