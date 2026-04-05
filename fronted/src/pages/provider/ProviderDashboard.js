import { useNavigate }  from "react-router-dom";
import { useAuth }      from "../../hooks/useAuth";
import useBookings      from "../../hooks/useBookings";
import useServices      from "../../hooks/useServices";
import StatusBadge      from "../../components/common/StatusBadge"
import Loader           from "../../components/common/Loader";

const CATEGORY_META = {
  ELECTRICIAN: { icon: "⚡", color: "#f59e0b", bg: "#fffbeb" },
  PLUMBER    : { icon: "🔧", color: "#0284c7", bg: "#e0f2fe" },
  TUTOR      : { icon: "📚", color: "#7c3aed", bg: "#f5f3ff" },
  CLEANER    : { icon: "🧹", color: "#16a34a", bg: "#f0fdf4" },
};

const ProviderDashboard = () => {
  const { user }    = useAuth();
  const navigate    = useNavigate();

  const {
    bookings,
    stats : bStats,
    loading: bLoading,
    updateBookingStatus,
  } = useBookings();

  const {
    services,
    stats : sStats,
    loading: sLoading,
  } = useServices();

  const loading = bLoading || sLoading;

  // ── Recent 4 bookings ──
  const recentBookings = [...bookings]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 4);

  // ── Pending bookings that need action ──
  const pendingBookings = bookings.filter((b) => b.status === "PENDING");

  // ── Active services ──
  const activeServices = services.filter((s) => s.isActive).slice(0, 4);

  if (loading) return <Loader />;

  return (
    <div style={s.page}>
      <div style={s.inner}>

        {/* ════════════════════════════════════════
            HERO HEADER
        ════════════════════════════════════════ */}
        <div style={s.heroCard}>
          <div style={s.heroBlob} />
          <div style={s.heroLeft}>
            <div style={s.heroAvatar}>
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <p style={s.heroGreeting}>Good to see you 👋</p>
              <h1 style={s.heroName}>{user?.name}</h1>
              <div style={s.heroMeta}>
                <span style={s.heroMetaItem}>✉ {user?.email}</span>
                <span style={s.heroMetaDot}>·</span>
                <span style={s.heroMetaItem}>📍 {user?.place}</span>
                <span style={s.heroMetaDot}>·</span>
                <StatusBadge status="PROVIDER" type="role" size="sm" />
              </div>
            </div>
          </div>
          <div style={s.heroRight}>
            <button
              style={s.heroBtn}
              onClick={() => navigate("/provider/services")}
            >
              + Add Service
            </button>
            <button
              style={s.heroBtnOutline}
              onClick={() => navigate("/provider/bookings")}
            >
              View Bookings
            </button>
          </div>
        </div>

        {/* ════════════════════════════════════════
            STATS GRID
        ════════════════════════════════════════ */}
        <div style={s.statsGrid}>
          <StatCard
            icon="📦"
            label="Total Services"
            value={sStats.total}
            sub={`${sStats.active} active`}
            color="#0f4c75"
            bg="#e0f2fe"
            onClick={() => navigate("/provider/services")}
          />
          <StatCard
            icon="📋"
            label="Total Bookings"
            value={bStats.total}
            sub={`${bStats.pending} pending`}
            color="#7c3aed"
            bg="#f5f3ff"
            onClick={() => navigate("/provider/bookings")}
          />
          <StatCard
            icon="✅"
            label="Completed"
            value={bStats.completed}
            sub="jobs done"
            color="#16a34a"
            bg="#f0fdf4"
            onClick={() => navigate("/provider/bookings")}
          />
          <StatCard
            icon="💰"
            label="Total Revenue"
            value={`₹${bStats.revenue.toLocaleString()}`}
            sub="from completed"
            color="#16a34a"
            bg="#f0fdf4"
            isRevenue
          />
          <StatCard
            icon="🕐"
            label="Pending"
            value={bStats.pending}
            sub="need action"
            color="#d97706"
            bg="#fffbeb"
            urgent={bStats.pending > 0}
            onClick={() => navigate("/provider/bookings")}
          />
          <StatCard
            icon="💰"
            label="Avg Price/hr"
            value={`₹${sStats.avgPrice}`}
            sub="across services"
            color="#0284c7"
            bg="#e0f2fe"
            isRevenue
          />
        </div>

        {/* ════════════════════════════════════════
            PENDING BOOKINGS ALERT
        ════════════════════════════════════════ */}
        {pendingBookings.length > 0 && (
          <div style={s.pendingSection}>
            <div style={s.pendingSectionHeader}>
              <div style={s.pendingTitleWrap}>
                <span style={s.pendingDot} />
                <h2 style={s.pendingSectionTitle}>
                  Action Required — {pendingBookings.length} Pending Booking
                  {pendingBookings.length !== 1 ? "s" : ""}
                </h2>
              </div>
              <button
                style={s.viewAllBtn}
                onClick={() => navigate("/provider/bookings")}
              >
                View All →
              </button>
            </div>

            <div style={s.pendingList}>
              {pendingBookings.slice(0, 3).map((booking) => (
                <div key={booking._id} style={s.pendingRow}>

                  <div style={s.pendingLeft}>
                    <div style={{
                      ...s.pendingCatIcon,
                      background: CATEGORY_META[booking.service?.category]?.bg || "#f9fafb",
                    }}>
                      {CATEGORY_META[booking.service?.category]?.icon || "🛠"}
                    </div>
                    <div>
                      <p style={s.pendingServiceName}>
                        {booking.service?.title}
                      </p>
                      <p style={s.pendingCustomer}>
   {booking.customer?.name}
  {booking.customer?.place && ` · 📍 ${booking.customer.place}`}
  {booking.customer?.phone && ` · 📞 ${booking.customer.phone}`} · 📅{" "}
  {new Date(booking.bookingDate).toLocaleDateString("en-IN", {
    day: "numeric", month: "short",
  })} · 🕐 {booking.timeSlot}
</p>
                    </div>
                  </div>

                  <div style={s.pendingRight}>
                    <span style={s.pendingPrice}>
                      ₹{booking.totalPrice}
                    </span>
                    <button
                      style={s.confirmBtn}
                      onClick={() =>
                        updateBookingStatus(booking._id, "CONFIRMED")
                      }
                    >
                      ✅ Confirm
                    </button>
                    <button
                      style={s.declineBtn}
                      onClick={() =>
                        updateBookingStatus(booking._id, "CANCELLED")
                      }
                    >
                      ✕
                    </button>
                  </div>

                </div>
              ))}
            </div>

            {pendingBookings.length > 3 && (
              <button
                style={s.morePendingBtn}
                onClick={() => navigate("/provider/bookings")}
              >
                +{pendingBookings.length - 3} more pending bookings →
              </button>
            )}
          </div>
        )}

        {/* ════════════════════════════════════════
            BOTTOM ROW
        ════════════════════════════════════════ */}
        <div style={s.bottomRow}>

          {/* Recent bookings */}
          <div style={s.recentCard}>
            <div style={s.cardHeader}>
              <h2 style={s.cardTitle}>🕐 Recent Bookings</h2>
              <button
                style={s.cardViewAll}
                onClick={() => navigate("/provider/bookings")}
              >
                View All →
              </button>
            </div>

            {recentBookings.length === 0 ? (
              <p style={s.emptyText}>No bookings yet.</p>
            ) : (
              <div style={s.recentList}>
                {recentBookings.map((b) => (
                  <div key={b._id} style={s.recentRow}>
                    <div style={{
                      ...s.recentIcon,
                      background: CATEGORY_META[b.service?.category]?.bg || "#f9fafb",
                    }}>
                      {CATEGORY_META[b.service?.category]?.icon || "🛠"}
                    </div>
                    <div style={s.recentInfo}>
                      <p style={s.recentService}>
                        {b.service?.title}
                      </p>
                      <p style={s.recentMeta}>
                        {b.customer?.name} · {new Date(b.bookingDate)
                          .toLocaleDateString("en-IN", {
                            day: "numeric", month: "short",
                          })}
                      </p>
                    </div>
                    <div style={s.recentRight}>
                      <StatusBadge status={b.status} size="sm" />
                      <span style={s.recentPrice}>₹{b.totalPrice}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Active services */}
          <div style={s.servicesCard}>
            <div style={s.cardHeader}>
              <h2 style={s.cardTitle}>🛠 Active Services</h2>
              <button
                style={s.cardViewAll}
                onClick={() => navigate("/provider/services")}
              >
                Manage →
              </button>
            </div>

            {activeServices.length === 0 ? (
              <div style={s.noServicesWrap}>
                <p style={s.emptyText}>No active services.</p>
                <button
                  style={s.addServiceBtn}
                  onClick={() => navigate("/provider/services")}
                >
                  + Add Your First Service
                </button>
              </div>
            ) : (
              <div style={s.servicesList}>
                {activeServices.map((service) => {
                  const meta = CATEGORY_META[service.category] || {};
                  return (
                    <div key={service._id} style={s.serviceRow}>
                      <div style={{
                        ...s.serviceIcon,
                        background: meta.bg,
                        color     : meta.color,
                      }}>
                        {meta.icon}
                      </div>
                      <div style={s.serviceInfo}>
                        <p style={s.serviceTitle}>{service.title}</p>
                        <p style={s.serviceMeta}>
                          {service.category} · ₹{service.pricePerHour}/hr
                        </p>
                      </div>
                      <StatusBadge
                        status={service.isActive}
                        type="active"
                        size="sm"
                      />
                    </div>
                  );
                })}
              </div>
            )}

            {/* Booking breakdown */}
            {bStats.total > 0 && (
              <>
                <div style={s.cardDivider} />
                <div style={s.breakdownWrap}>
                  <p style={s.breakdownTitle}>Booking Breakdown</p>
                  <div style={s.breakdownBar}>
                    {[
                      { val: bStats.pending,   color: "#f59e0b" },
                      { val: bStats.confirmed, color: "#0284c7" },
                      { val: bStats.completed, color: "#16a34a" },
                      { val: bStats.cancelled, color: "#dc2626" },
                    ].map((seg, i) => (
                      <div
                        key={i}
                        style={{
                          ...s.breakdownSeg,
                          width     : `${(seg.val / bStats.total) * 100}%`,
                          background: seg.color,
                        }}
                      />
                    ))}
                  </div>
                  <div style={s.breakdownLegend}>
                    {[
                      { label: "Pending",   val: bStats.pending,   color: "#f59e0b" },
                      { label: "Confirmed", val: bStats.confirmed, color: "#0284c7" },
                      { label: "Completed", val: bStats.completed, color: "#16a34a" },
                      { label: "Cancelled", val: bStats.cancelled, color: "#dc2626" },
                    ].map((item) => (
                      <div key={item.label} style={s.legendItem}>
                        <span style={{ ...s.legendDot, background: item.color }} />
                        <span style={s.legendLabel}>{item.label}</span>
                        <span style={s.legendVal}>{item.val}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

// ── StatCard sub-component ──
const StatCard = ({
  icon, label, value, sub, color, bg,
  onClick, isRevenue, urgent,
}) => (
  <div
    style={{
      ...s.statCard,
      cursor   : onClick ? "pointer" : "default",
      borderTop: `3px solid ${color}`,
      ...(urgent ? { border: `1.5px solid #fde68a`, borderTop: `3px solid #f59e0b` } : {}),
    }}
    onClick={onClick}
  >
    <div style={{ ...s.statIconWrap, background: bg }}>
      <span style={s.statIcon}>{icon}</span>
      {urgent && <span style={s.urgentBadge}>{"\u2022"}</span>}
    </div>
    <div>
      <p style={s.statLabel}>{label}</p>
      <p style={{
        ...s.statValue,
        color,
        fontSize: isRevenue ? "1.2rem" : "1.6rem",
      }}>
        {value}
      </p>
      {sub && <p style={s.statSub}>{sub}</p>}
    </div>
    {onClick && <span style={s.statArrow}>→</span>}
  </div>
);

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

  // Hero card
  heroCard: {
    background   : "linear-gradient(135deg, #0a0f1e 0%, #0f4c75 60%, #1a6ea8 100%)",
    borderRadius : "20px",
    padding      : "32px",
    display      : "flex",
    alignItems   : "center",
    justifyContent: "space-between",
    gap          : "24px",
    marginBottom : "28px",
    position     : "relative",
    overflow     : "hidden",
    flexWrap     : "wrap",
  },
  heroBlob: {
    position    : "absolute",
    top         : "-60px",
    right       : "-60px",
    width       : "250px",
    height      : "250px",
    borderRadius: "50%",
    background  : "rgba(244,162,97,0.1)",
    filter      : "blur(50px)",
    pointerEvents: "none",
  },
  heroLeft: {
    display  : "flex",
    alignItems: "center",
    gap      : "20px",
    zIndex   : 1,
  },
  heroAvatar: {
    width         : "60px",
    height        : "60px",
    borderRadius  : "16px",
    background    : "rgba(255,255,255,0.15)",
    border        : "2px solid rgba(255,255,255,0.2)",
    color         : "#f0f4ff",
    display       : "flex",
    alignItems    : "center",
    justifyContent: "center",
    fontSize      : "1.5rem",
    fontWeight    : 800,
    flexShrink    : 0,
    backdropFilter: "blur(10px)",
  },
  heroGreeting: {
    fontSize : "0.85rem",
    color    : "rgba(240,244,255,0.6)",
    margin   : "0 0 4px",
  },
  heroName: {
    fontFamily: "'Syne', sans-serif",
    fontSize  : "1.5rem",
    fontWeight: 800,
    color     : "#f0f4ff",
    margin    : "0 0 8px",
  },
  heroMeta: {
    display  : "flex",
    alignItems: "center",
    gap      : "8px",
    flexWrap : "wrap",
  },
  heroMetaItem: {
    fontSize: "0.78rem",
    color   : "rgba(240,244,255,0.55)",
  },
  heroMetaDot: {
    color  : "rgba(240,244,255,0.25)",
    fontSize: "0.8rem",
  },
  heroRight: {
    display  : "flex",
    gap      : "10px",
    zIndex   : 1,
    flexWrap : "wrap",
  },
  heroBtn: {
    padding     : "11px 22px",
    background  : "#f4a261",
    color       : "#0a0f1e",
    border      : "none",
    borderRadius: "10px",
    fontSize    : "0.875rem",
    fontWeight  : 700,
    cursor      : "pointer",
    fontFamily  : "'DM Sans', sans-serif",
    whiteSpace  : "nowrap",
  },
  heroBtnOutline: {
    padding     : "11px 22px",
    background  : "rgba(255,255,255,0.1)",
    color       : "#f0f4ff",
    border      : "1px solid rgba(255,255,255,0.2)",
    borderRadius: "10px",
    fontSize    : "0.875rem",
    fontWeight  : 600,
    cursor      : "pointer",
    fontFamily  : "'DM Sans', sans-serif",
    whiteSpace  : "nowrap",
  },

  // Stats grid
  statsGrid: {
    display            : "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(180px,1fr))",
    gap                : "16px",
    marginBottom       : "28px",
  },
  statCard: {
    background  : "#fff",
    borderRadius: "14px",
    border      : "1px solid #e8eef8",
    padding     : "20px",
    display     : "flex",
    flexDirection: "column",
    gap         : "12px",
    boxShadow   : "0 2px 12px rgba(15,76,117,0.06)",
    transition  : "box-shadow 0.2s, transform 0.2s",
    position    : "relative",
  },
  statIconWrap: {
    width         : "42px",
    height        : "42px",
    borderRadius  : "12px",
    display       : "flex",
    alignItems    : "center",
    justifyContent: "center",
    position      : "relative",
  },
  statIcon : { fontSize: "1.2rem" },
  urgentBadge: {
    position    : "absolute",
    top         : "-3px",
    right       : "-3px",
    width       : "10px",
    height      : "10px",
    borderRadius: "50%",
    background  : "#f59e0b",
    border      : "2px solid #fff",
    fontSize    : "0",
  },
  statLabel: {
    fontSize     : "0.75rem",
    color        : "#9ca3af",
    margin       : "0 0 4px",
    fontWeight   : 500,
    textTransform: "uppercase",
    letterSpacing: "0.04em",
  },
  statValue: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 800,
    margin    : "0 0 3px",
    lineHeight: 1,
  },
  statSub: {
    fontSize: "0.72rem",
    color   : "#9ca3af",
    margin  : 0,
  },
  statArrow: {
    position: "absolute",
    top     : "16px",
    right   : "16px",
    color   : "#d1d5db",
    fontSize: "0.9rem",
  },

  // Pending section
  pendingSection: {
    background  : "#fff",
    borderRadius: "16px",
    border      : "1.5px solid #fde68a",
    padding     : "24px",
    marginBottom: "24px",
    boxShadow   : "0 4px 20px rgba(245,158,11,0.1)",
  },
  pendingSectionHeader: {
    display       : "flex",
    justifyContent: "space-between",
    alignItems    : "center",
    marginBottom  : "16px",
  },
  pendingTitleWrap: {
    display  : "flex",
    alignItems: "center",
    gap      : "10px",
  },
  pendingDot: {
    width       : "10px",
    height      : "10px",
    borderRadius: "50%",
    background  : "#f59e0b",
    flexShrink  : 0,
    boxShadow   : "0 0 8px rgba(245,158,11,0.6)",
  },
  pendingSectionTitle: {
    fontFamily: "'Syne', sans-serif",
    fontSize  : "1rem",
    fontWeight: 700,
    color     : "#92400e",
    margin    : 0,
  },
  viewAllBtn: {
    background  : "transparent",
    border      : "none",
    color       : "#0f4c75",
    fontSize    : "0.85rem",
    fontWeight  : 600,
    cursor      : "pointer",
    fontFamily  : "'DM Sans', sans-serif",
  },
  pendingList: {
    display      : "flex",
    flexDirection: "column",
    gap          : "10px",
  },
  pendingRow: {
    display       : "flex",
    alignItems    : "center",
    justifyContent: "space-between",
    gap           : "16px",
    padding       : "14px 16px",
    background    : "#fffbeb",
    borderRadius  : "12px",
    border        : "1px solid #fde68a",
    flexWrap      : "wrap",
  },
  pendingLeft: {
    display  : "flex",
    alignItems: "center",
    gap      : "12px",
    flex     : 1,
    minWidth : 0,
  },
  pendingCatIcon: {
    width         : "36px",
    height        : "36px",
    borderRadius  : "8px",
    display       : "flex",
    alignItems    : "center",
    justifyContent: "center",
    fontSize      : "1rem",
    flexShrink    : 0,
  },
  pendingServiceName: {
    fontSize    : "0.875rem",
    fontWeight  : 700,
    color       : "#111827",
    margin      : "0 0 3px",
    whiteSpace  : "nowrap",
    overflow    : "hidden",
    textOverflow: "ellipsis",
  },
  pendingCustomer: {
    fontSize: "0.75rem",
    color   : "#6b7280",
    margin  : 0,
  },
  pendingRight: {
    display  : "flex",
    alignItems: "center",
    gap      : "10px",
    flexShrink: 0,
  },
  pendingPrice: {
    fontSize  : "0.9rem",
    fontWeight: 700,
    color     : "#16a34a",
  },
  confirmBtn: {
    padding     : "7px 16px",
    background  : "#0f4c75",
    color       : "#fff",
    border      : "none",
    borderRadius: "8px",
    fontSize    : "0.8rem",
    fontWeight  : 600,
    cursor      : "pointer",
    fontFamily  : "'DM Sans', sans-serif",
    whiteSpace  : "nowrap",
  },
  declineBtn: {
    padding     : "7px 12px",
    background  : "#fff1f2",
    color       : "#dc2626",
    border      : "1px solid #fecdd3",
    borderRadius: "8px",
    fontSize    : "0.85rem",
    cursor      : "pointer",
    fontFamily  : "'DM Sans', sans-serif",
  },
  morePendingBtn: {
    display     : "block",
    width       : "100%",
    marginTop   : "12px",
    padding     : "10px",
    background  : "transparent",
    border      : "1.5px dashed #fde68a",
    borderRadius: "10px",
    color       : "#d97706",
    fontSize    : "0.85rem",
    fontWeight  : 600,
    cursor      : "pointer",
    fontFamily  : "'DM Sans', sans-serif",
    textAlign   : "center",
  },

  // Bottom row
  bottomRow: {
    display            : "grid",
    gridTemplateColumns: "1.3fr 1fr",
    gap                : "20px",
  },

  // Cards
  recentCard: {
    background  : "#fff",
    borderRadius: "16px",
    border      : "1px solid #e8eef8",
    padding     : "24px",
    boxShadow   : "0 2px 16px rgba(15,76,117,0.07)",
  },
  servicesCard: {
    background  : "#fff",
    borderRadius: "16px",
    border      : "1px solid #e8eef8",
    padding     : "24px",
    boxShadow   : "0 2px 16px rgba(15,76,117,0.07)",
    display     : "flex",
    flexDirection: "column",
    gap         : "0",
  },
  cardHeader: {
    display       : "flex",
    justifyContent: "space-between",
    alignItems    : "center",
    marginBottom  : "16px",
  },
  cardTitle: {
    fontFamily: "'Syne', sans-serif",
    fontSize  : "1rem",
    fontWeight: 700,
    color     : "#0a0f1e",
    margin    : 0,
  },
  cardViewAll: {
    background  : "transparent",
    border      : "none",
    color       : "#0f4c75",
    fontSize    : "0.82rem",
    fontWeight  : 600,
    cursor      : "pointer",
    fontFamily  : "'DM Sans', sans-serif",
  },
  cardDivider: {
    height    : "1px",
    background: "#f1f5f9",
    margin    : "16px 0",
  },

  // Recent bookings
  recentList: {
    display      : "flex",
    flexDirection: "column",
    gap          : "10px",
  },
  recentRow: {
    display  : "flex",
    alignItems: "center",
    gap      : "12px",
    padding  : "10px 12px",
    background: "#f8faff",
    borderRadius: "10px",
    border   : "1px solid #e8eef8",
  },
  recentIcon: {
    width         : "34px",
    height        : "34px",
    borderRadius  : "8px",
    display       : "flex",
    alignItems    : "center",
    justifyContent: "center",
    fontSize      : "0.95rem",
    flexShrink    : 0,
  },
  recentInfo: { flex: 1, minWidth: 0 },
  recentService: {
    fontSize    : "0.82rem",
    fontWeight  : 600,
    color       : "#111827",
    margin      : "0 0 3px",
    whiteSpace  : "nowrap",
    overflow    : "hidden",
    textOverflow: "ellipsis",
  },
  recentMeta: {
    fontSize: "0.72rem",
    color   : "#9ca3af",
    margin  : 0,
  },
  recentRight: {
    display      : "flex",
    flexDirection: "column",
    alignItems   : "flex-end",
    gap          : "4px",
    flexShrink   : 0,
  },
  recentPrice: {
    fontSize  : "0.8rem",
    fontWeight: 700,
    color     : "#16a34a",
  },

  // Active services list
  servicesList: {
    display      : "flex",
    flexDirection: "column",
    gap          : "10px",
  },
  serviceRow: {
    display  : "flex",
    alignItems: "center",
    gap      : "12px",
    padding  : "10px 12px",
    background: "#f8faff",
    borderRadius: "10px",
    border   : "1px solid #e8eef8",
  },
  serviceIcon: {
    width         : "34px",
    height        : "34px",
    borderRadius  : "8px",
    display       : "flex",
    alignItems    : "center",
    justifyContent: "center",
    fontSize      : "0.95rem",
    flexShrink    : 0,
  },
  serviceInfo: { flex: 1, minWidth: 0 },
  serviceTitle: {
    fontSize    : "0.82rem",
    fontWeight  : 600,
    color       : "#111827",
    margin      : "0 0 2px",
    whiteSpace  : "nowrap",
    overflow    : "hidden",
    textOverflow: "ellipsis",
  },
  serviceMeta: {
    fontSize: "0.72rem",
    color   : "#9ca3af",
    margin  : 0,
  },
  noServicesWrap: {
    textAlign: "center",
    padding  : "16px 0",
  },
  addServiceBtn: {
    marginTop   : "10px",
    padding     : "9px 20px",
    background  : "linear-gradient(135deg, #0f4c75, #1a6ea8)",
    color       : "#fff",
    border      : "none",
    borderRadius: "8px",
    fontSize    : "0.85rem",
    fontWeight  : 600,
    cursor      : "pointer",
    fontFamily  : "'DM Sans', sans-serif",
  },

  // Breakdown bar
  breakdownWrap: { marginTop: "4px" },
  breakdownTitle: {
    fontSize     : "0.75rem",
    fontWeight   : 600,
    color        : "#6b7280",
    margin       : "0 0 8px",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
  },
  breakdownBar: {
    height      : "6px",
    borderRadius: "99px",
    overflow    : "hidden",
    background  : "#e5e7eb",
    display     : "flex",
    marginBottom: "10px",
  },
  breakdownSeg: {
    height    : "100%",
    transition: "width 0.5s",
  },
  breakdownLegend: {
    display            : "grid",
    gridTemplateColumns: "1fr 1fr",
    gap                : "5px",
  },
  legendItem: {
    display  : "flex",
    alignItems: "center",
    gap      : "5px",
  },
  legendDot: {
    width       : "7px",
    height      : "7px",
    borderRadius: "50%",
    flexShrink  : 0,
  },
  legendLabel: {
    fontSize: "0.72rem",
    color   : "#6b7280",
    flex    : 1,
  },
  legendVal: {
    fontSize  : "0.75rem",
    fontWeight: 700,
    color     : "#374151",
  },

  emptyText: {
    fontSize : "0.875rem",
    color    : "#9ca3af",
    textAlign: "center",
    padding  : "12px 0",
    margin   : 0,
  },
};

export default ProviderDashboard;