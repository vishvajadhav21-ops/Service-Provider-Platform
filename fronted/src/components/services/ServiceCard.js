import { useState } from "react";
import { deleteServiceApi } from "../../api/serviceApi";
import { useAuth } from "../../hooks/useAuth";

const CATEGORY_CONFIG = {
  ELECTRICIAN: { icon: "⚡", color: "#f59e0b", bg: "#fffbeb", border: "#fde68a" },
  PLUMBER: { icon: "🔧", color: "#0284c7", bg: "#e0f2fe", border: "#bae6fd" },
  TUTOR: { icon: "📚", color: "#7c3aed", bg: "#f5f3ff", border: "#ddd6fe" },
  CLEANER: { icon: "🧹", color: "#16a34a", bg: "#f0fdf4", border: "#bbf7d0" },
};

const ServiceCard = ({ service, onEdit, onDelete, showBookButton = false, onBook }) => {
  const { isProvider, isAdmin, user } = useAuth();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const category = CATEGORY_CONFIG[service.category] || {
    icon: "🛠",
    color: "#6b7280",
    bg: "#f9fafb",
    border: "#e5e7eb",
  };

  // Provider owns this service
  const isOwner = isProvider && service.provider?._id === user?.id;

  const handleDelete = async () => {
    if (!window.confirm(`Deactivate "${service.title}"? It won't appear in listings.`)) return;
    setDeleting(true);
    setError("");
    try {
      await deleteServiceApi(service._id);
      onDelete && onDelete(service._id);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to deactivate service.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div style={s.card}>

      {/* ── Top accent bar based on category ── */}
      <div style={{ ...s.accentBar, background: category.color }} />

      <div style={s.cardBody}>

        {/* ── Category badge + active indicator ── */}
        <div style={s.topRow}>
          <span
            style={{
              ...s.categoryBadge,
              color: category.color,
              background: category.bg,
              border: `1px solid ${category.border}`,
            }}
          >
            {category.icon} {service.category}
          </span>

          <span style={service.isActive ? s.activeDot : s.inactiveDot}>
            {service.isActive ? "● Active" : "● Inactive"}
          </span>
        </div>

        {/* ── Title ── */}
        <h3 style={s.title}>{service.title}</h3>

        {/* ── Description ── */}
        {service.description && (
          <p style={s.description}>{service.description}</p>
        )}

        {/* ── Divider ── */}
        <div style={s.divider} />

        {/* ── Price + Provider info ── */}
        <div style={s.metaRow}>
          <div style={s.priceWrap}>
            <span style={s.priceAmount}>₹{service.pricePerHour}</span>
            <span style={s.priceLabel}> / hr</span>
          </div>

          {/* Show provider name to customers */}
          {/* Show provider name to customers */}
          {!isProvider && !isAdmin && service.provider?.name && (
            <div style={s.providerInfo}>
              <span style={s.providerAvatar}>
                {service.provider.name.charAt(0).toUpperCase()}
              </span>
              <div>
                <p style={s.providerName}>{service.provider.name}</p>
                <p style={s.providerRole}>Provider</p>
                {service.provider?.place && (
                  <p style={s.providerPlace}>📍 {service.provider.place}</p>
                )}
                {service.provider?.phone && (
                  <p style={s.providerPhone}>📞 {service.provider.phone}</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ── Error ── */}
        {error && <p style={s.errorText}>{error}</p>}

        {/* ── Actions ── */}
        <div style={s.actions}>

          {/* Customer — Book button */}
          {showBookButton && (
            <button style={s.bookBtn} onClick={() => onBook && onBook(service)}>
              📅 Book Now
            </button>
          )}

          {/* Provider — Edit + Delete (only owner) */}
          {(isOwner || isAdmin) && (
            <>
              {isOwner && (
                <button
                  style={s.editBtn}
                  onClick={() => onEdit && onEdit(service)}
                >
                  ✏ Edit
                </button>
              )}
              <button
                style={deleting ? { ...s.deleteBtn, ...s.disabledBtn } : s.deleteBtn}
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? "Deactivating..." : "🗑 Deactivate"}
              </button>
            </>
          )}
        </div>

      </div>
    </div>
  );
};

// ── Styles ──
const s = {
  card: {
    background: "#ffffff",
    borderRadius: "16px",
    border: "1px solid #e8eef8",
    boxShadow: "0 2px 16px rgba(15,76,117,0.07)",
    overflow: "hidden",
    fontFamily: "'DM Sans', sans-serif",
    transition: "transform 0.2s, box-shadow 0.2s",
    display: "flex",
    flexDirection: "column",
  },
  accentBar: {
    height: "4px",
    width: "100%",
  },

  providerPlace: {
    fontSize: "0.72rem",
    color: "#6b7280",
    margin: 0,
  },

  cardBody: {
    padding: "22px",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    flex: 1,
  },

  // Top row
  topRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  categoryBadge: {
    fontSize: "0.72rem",
    fontWeight: 700,
    borderRadius: "99px",
    padding: "4px 12px",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
  },
  activeDot: {
    fontSize: "0.72rem",
    fontWeight: 600,
    color: "#16a34a",
  },
  inactiveDot: {
    fontSize: "0.72rem",
    fontWeight: 600,
    color: "#9ca3af",
  },

  // Content
  title: {
    fontFamily: "'Syne', sans-serif",
    fontSize: "1.1rem",
    fontWeight: 700,
    color: "#0a0f1e",
    margin: 0,
    lineHeight: 1.3,
  },
  description: {
    fontSize: "0.875rem",
    color: "#6b7280",
    margin: 0,
    lineHeight: 1.6,
    display: "-webkit-box",
    WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
  },

  divider: {
    height: "1px",
    background: "#f1f5f9",
    margin: "4px 0",
  },

  providerPhone: {
  fontSize    : "0.72rem",
  color       : "#16a34a",
  fontWeight  : 600,
  margin      : "2px 0 0",
  background  : "#f0fdf4",
  borderRadius: "99px",
  padding     : "2px 8px",
  display     : "inline-block",
},

  // Meta
  metaRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  priceWrap: {
    display: "flex",
    alignItems: "baseline",
    gap: "2px",
  },
  priceAmount: {
    fontFamily: "'Syne', sans-serif",
    fontSize: "1.4rem",
    fontWeight: 800,
    color: "#0f4c75",
  },
  priceLabel: {
    fontSize: "0.85rem",
    color: "#9ca3af",
  },
  providerInfo: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  providerAvatar: {
    width: "32px",
    height: "32px",
    borderRadius: "50%",
    background: "linear-gradient(135deg, #0f4c75, #1a6ea8)",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "0.85rem",
    fontWeight: 700,
    flexShrink: 0,
  },
  providerName: {
    fontSize: "0.85rem",
    fontWeight: 600,
    color: "#111827",
    margin: "0 0 1px",
  },
  providerRole: {
    fontSize: "0.72rem",
    color: "#9ca3af",
    margin: 0,
  },

  // Actions
  actions: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
    marginTop: "4px",
  },
  bookBtn: {
    flex: 1,
    padding: "10px 16px",
    background: "linear-gradient(135deg, #0f4c75, #1a6ea8)",
    color: "#fff",
    border: "none",
    borderRadius: "10px",
    fontSize: "0.9rem",
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif",
    transition: "opacity 0.2s",
  },
  editBtn: {
    padding: "9px 16px",
    background: "#f0f9ff",
    color: "#0284c7",
    border: "1px solid #bae6fd",
    borderRadius: "10px",
    fontSize: "0.875rem",
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif",
    transition: "all 0.2s",
  },
  deleteBtn: {
    padding: "9px 16px",
    background: "#fff1f2",
    color: "#be123c",
    border: "1px solid #fecdd3",
    borderRadius: "10px",
    fontSize: "0.875rem",
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "'DM Sans', sans-serif",
    transition: "all 0.2s",
  },
  disabledBtn: {
    opacity: 0.6,
    cursor: "not-allowed",
  },
  errorText: {
    color: "#be123c",
    fontSize: "0.82rem",
    margin: 0,
  },
};

export default ServiceCard;