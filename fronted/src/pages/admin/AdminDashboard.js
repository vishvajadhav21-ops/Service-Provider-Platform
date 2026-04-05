import { useNavigate } from "react-router-dom";
import useBookings from "../../hooks/useBookings";
import useServices from "../../hooks/useServices";
import { getAllUsersApi } from "../../api/userApi";
import { useState, useEffect } from "react";
import Loader from "../../components/common/Loader";
import StatusBadge from "../../components/common/StatusBadge";

const AdminDashboard = () => {
  const navigate = useNavigate();

  const { stats: bStats, bookings, loading: bLoading } = useBookings();
  const { stats: sStats, loading: sLoading }            = useServices();

  const [users,    setUsers]    = useState([]);
  const [uLoading, setULoading] = useState(false);

  // Fetch all users for user stats
  useEffect(() => {
    const fetchUsers = async () => {
      setULoading(true);
      try {
        const { data } = await getAllUsersApi();
        setUsers(data);
      } catch {
        // silently fail on dashboard
      } finally {
        setULoading(false);
      }
    };
    fetchUsers();
  }, []);

  const loading = bLoading || sLoading || uLoading;

  // ── Derived user stats ──
  const userStats = {
    total   : users.length,
    customers: users.filter((u) => u.role === "CUSTOMER").length,
    providers: users.filter((u) => u.role === "PROVIDER").length,
    admins  : users.filter((u) => u.role === "ADMIN").length,
    verified: users.filter((u) => u.isVerified).length,
  };

  // ── Recent 5 bookings for activity feed ──
  const recentBookings = [...bookings]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  if (loading) return <Loader />;

  return (
    <div style={s.page}>
      <div style={s.inner}>

        {/* ── Header ── */}
        <div style={s.header}>
          <div>
            <h1 style={s.title}>Admin Dashboard</h1>
            <p style={s.subtitle}>
              Welcome back — here's what's happening on ServeHub today.
            </p>
          </div>
          <div style={s.headerBadge}>
            <span style={s.headerBadgeIcon}>🛡</span>
            <span style={s.headerBadgeText}>Admin Panel</span>
          </div>
        </div>

        {/* ── Stat Cards Row 1 — Bookings ── */}
        <div style={s.sectionLabel}>📅 Booking Overview</div>
        <div style={s.statsGrid}>
          <StatCard
            icon="📋"
            label="Total Bookings"
            value={bStats.total}
            color="#0f4c75"
            bg="#e0f2fe"
            onClick={() => navigate("/admin/bookings")}
          />
          <StatCard
            icon="🕐"
            label="Pending"
            value={bStats.pending}
            color="#d97706"
            bg="#fffbeb"
            onClick={() => navigate("/admin/bookings")}
          />
          <StatCard
            icon="✅"
            label="Confirmed"
            value={bStats.confirmed}
            color="#0284c7"
            bg="#e0f2fe"
            onClick={() => navigate("/admin/bookings")}
          />
          <StatCard
            icon="🏁"
            label="Completed"
            value={bStats.completed}
            color="#16a34a"
            bg="#f0fdf4"
            onClick={() => navigate("/admin/bookings")}
          />
          <StatCard
            icon="✕"
            label="Cancelled"
            value={bStats.cancelled}
            color="#dc2626"
            bg="#fff1f2"
            onClick={() => navigate("/admin/bookings")}
          />
          <StatCard
            icon="💰"
            label="Total Revenue"
            value={`₹${bStats.revenue.toLocaleString()}`}
            color="#16a34a"
            bg="#f0fdf4"
            isRevenue
          />
        </div>

        {/* ── Stat Cards Row 2 — Services ── */}
        <div style={s.sectionLabel}>🛠 Service Overview</div>
        <div style={s.statsGrid}>
          <StatCard
            icon="📦"
            label="Total Services"
            value={sStats.total}
            color="#7c3aed"
            bg="#f5f3ff"
            onClick={() => navigate("/admin/services")}
          />
          <StatCard
            icon="✅"
            label="Active Services"
            value={sStats.active}
            color="#16a34a"
            bg="#f0fdf4"
            onClick={() => navigate("/admin/services")}
          />
          <StatCard
            icon="⚡"
            label="Electricians"
            value={sStats.byCategory.ELECTRICIAN}
            color="#f59e0b"
            bg="#fffbeb"
          />
          <StatCard
            icon="🔧"
            label="Plumbers"
            value={sStats.byCategory.PLUMBER}
            color="#0284c7"
            bg="#e0f2fe"
          />
          <StatCard
            icon="📚"
            label="Tutors"
            value={sStats.byCategory.TUTOR}
            color="#7c3aed"
            bg="#f5f3ff"
          />
          <StatCard
            icon="🧹"
            label="Cleaners"
            value={sStats.byCategory.CLEANER}
            color="#16a34a"
            bg="#f0fdf4"
          />
        </div>

        {/* ── Stat Cards Row 3 — Users ── */}
        <div style={s.sectionLabel}>👥 User Overview</div>
        <div style={s.statsGrid}>
          <StatCard
            icon="👥"
            label="Total Users"
            value={userStats.total}
            color="#0f4c75"
            bg="#e0f2fe"
            onClick={() => navigate("/admin/users")}
          />
          <StatCard
            icon="🏠"
            label="Customers"
            value={userStats.customers}
            color="#0284c7"
            bg="#e0f2fe"
            onClick={() => navigate("/admin/users")}
          />
          <StatCard
            icon="🔧"
            label="Providers"
            value={userStats.providers}
            color="#7c3aed"
            bg="#f5f3ff"
            onClick={() => navigate("/admin/users")}
          />
          <StatCard
            icon="💰"
            label="Avg Service Price"
            value={`₹${sStats.avgPrice}`}
            color="#16a34a"
            bg="#f0fdf4"
            isRevenue
          />
        </div>

        {/* ── Bottom Row: Recent Activity + Quick Actions ── */}
        <div style={s.bottomRow}>

          {/* Recent Bookings */}
          <div style={s.activityCard}>
            <div style={s.cardHeader}>
              <h2 style={s.cardTitle}>🕐 Recent Bookings</h2>
              <button
                style={s.viewAllBtn}
                onClick={() => navigate("/admin/bookings")}
              >
                View All →
              </button>
            </div>

            {recentBookings.length === 0 ? (
              <p style={s.emptyText}>No bookings yet.</p>
            ) : (
              <div style={s.activityList}>
                {recentBookings.map((b) => (
                  <div key={b._id} style={s.activityRow}>
                    <div style={s.activityIcon}>
                      {getCategoryIcon(b.service?.category)}
                    </div>
                    <div style={s.activityInfo}>
                      <p style={s.activityTitle}>
                        {b.service?.title || "Service"}
                      </p>
                      <p style={s.activitySub}>
                        {b.customer?.name} → {b.provider?.name}
                      </p>
                    </div>
                    <div style={s.activityRight}>
                      <StatusBadge status={b.status} size="sm" />
                      <p style={s.activityPrice}>₹{b.totalPrice}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div style={s.quickActionsCard}>
            <h2 style={s.cardTitle}>⚡ Quick Actions</h2>
            <div style={s.quickActionsList}>
              <QuickAction
                icon="👥"
                label="Manage Users"
                desc="View, search & delete users"
                color="#0284c7"
                bg="#e0f2fe"
                onClick={() => navigate("/admin/users")}
              />
              <QuickAction
                icon="🛠"
                label="Manage Services"
                desc="View & deactivate services"
                color="#7c3aed"
                bg="#f5f3ff"
                onClick={() => navigate("/admin/services")}
              />
              <QuickAction
                icon="📅"
                label="All Bookings"
                desc="View & monitor all bookings"
                color="#0f4c75"
                bg="#e0f2fe"
                onClick={() => navigate("/admin/bookings")}
              />
            </div>

            {/* Booking status breakdown bar */}
            <div style={s.breakdownWrap}>
              <p style={s.breakdownTitle}>Booking Status Breakdown</p>
              <div style={s.breakdownBar}>
                {bStats.total > 0 && (
                  <>
                    <div style={{
                      ...s.breakdownSegment,
                      width     : `${(bStats.pending   / bStats.total) * 100}%`,
                      background: "#f59e0b",
                    }} title={`Pending: ${bStats.pending}`} />
                    <div style={{
                      ...s.breakdownSegment,
                      width     : `${(bStats.confirmed / bStats.total) * 100}%`,
                      background: "#0284c7",
                    }} title={`Confirmed: ${bStats.confirmed}`} />
                    <div style={{
                      ...s.breakdownSegment,
                      width     : `${(bStats.completed / bStats.total) * 100}%`,
                      background: "#16a34a",
                    }} title={`Completed: ${bStats.completed}`} />
                    <div style={{
                      ...s.breakdownSegment,
                      width     : `${(bStats.cancelled / bStats.total) * 100}%`,
                      background: "#dc2626",
                    }} title={`Cancelled: ${bStats.cancelled}`} />
                  </>
                )}
              </div>
              <div style={s.breakdownLegend}>
                {[
                  { color: "#f59e0b", label: "Pending",   val: bStats.pending   },
                  { color: "#0284c7", label: "Confirmed",  val: bStats.confirmed },
                  { color: "#16a34a", label: "Completed",  val: bStats.completed },
                  { color: "#dc2626", label: "Cancelled",  val: bStats.cancelled },
                ].map((item) => (
                  <div key={item.label} style={s.legendItem}>
                    <span style={{ ...s.legendDot, background: item.color }} />
                    <span style={s.legendLabel}>{item.label}</span>
                    <span style={s.legendVal}>{item.val}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

// ── Sub-components ──

const StatCard = ({ icon, label, value, color, bg, onClick, isRevenue }) => (
  <div
    style={{
      ...s.statCard,
      cursor: onClick ? "pointer" : "default",
      borderTop: `3px solid ${color}`,
    }}
    onClick={onClick}
  >
    <div style={{ ...s.statIconWrap, background: bg }}>
      <span style={s.statIcon}>{icon}</span>
    </div>
    <div>
      <p style={s.statLabel}>{label}</p>
      <p style={{
        ...s.statValue,
        color,
        fontSize: isRevenue ? "1.3rem" : "1.7rem",
      }}>
        {value}
      </p>
    </div>
    {onClick && <span style={s.statArrow}>→</span>}
  </div>
);

const QuickAction = ({ icon, label, desc, color, bg, onClick }) => (
  <button style={s.quickAction} onClick={onClick}>
    <span style={{ ...s.quickActionIcon, background: bg, color }}>
      {icon}
    </span>
    <div style={s.quickActionText}>
      <p style={s.quickActionLabel}>{label}</p>
      <p style={s.quickActionDesc}>{desc}</p>
    </div>
    <span style={{ color: "#9ca3af", fontSize: "1rem" }}>→</span>
  </button>
);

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
    marginBottom  : "36px",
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
  headerBadge: {
    display    : "flex",
    alignItems : "center",
    gap        : "8px",
    background : "#fffbeb",
    border     : "1px solid #fde68a",
    borderRadius: "12px",
    padding    : "10px 16px",
  },
  headerBadgeIcon: { fontSize: "1.2rem" },
  headerBadgeText: {
    fontWeight: 700,
    color     : "#b45309",
    fontSize  : "0.875rem",
  },

  // Section label
  sectionLabel: {
    fontSize     : "0.8rem",
    fontWeight   : 700,
    color        : "#6b7280",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    margin       : "28px 0 14px",
  },

  // Stats grid
  statsGrid: {
    display            : "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))",
    gap                : "16px",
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
    width       : "40px",
    height      : "40px",
    borderRadius: "10px",
    display     : "flex",
    alignItems  : "center",
    justifyContent: "center",
  },
  statIcon : { fontSize: "1.2rem" },
  statLabel: {
    fontSize : "0.78rem",
    color    : "#9ca3af",
    margin   : "0 0 4px",
    fontWeight: 500,
  },
  statValue: {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 800,
    margin    : 0,
    lineHeight: 1,
  },
  statArrow: {
    position : "absolute",
    top      : "16px",
    right    : "16px",
    color    : "#d1d5db",
    fontSize : "0.9rem",
  },

  // Bottom row
  bottomRow: {
    display            : "grid",
    gridTemplateColumns: "1.4fr 1fr",
    gap                : "20px",
    marginTop          : "28px",
  },

  // Activity card
  activityCard: {
    background  : "#fff",
    borderRadius: "16px",
    border      : "1px solid #e8eef8",
    padding     : "24px",
    boxShadow   : "0 2px 16px rgba(15,76,117,0.07)",
  },
  cardHeader: {
    display       : "flex",
    justifyContent: "space-between",
    alignItems    : "center",
    marginBottom  : "20px",
  },
  cardTitle: {
    fontFamily: "'Syne', sans-serif",
    fontSize  : "1rem",
    fontWeight: 700,
    color     : "#0a0f1e",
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
  activityList: {
    display      : "flex",
    flexDirection: "column",
    gap          : "12px",
  },
  activityRow: {
    display   : "flex",
    alignItems: "center",
    gap       : "12px",
    padding   : "12px",
    background: "#f8faff",
    borderRadius: "10px",
    border    : "1px solid #e8eef8",
  },
  activityIcon: {
    width         : "36px",
    height        : "36px",
    borderRadius  : "8px",
    background    : "#e0f2fe",
    display       : "flex",
    alignItems    : "center",
    justifyContent: "center",
    fontSize      : "1rem",
    flexShrink    : 0,
  },
  activityInfo: { flex: 1, minWidth: 0 },
  activityTitle: {
    fontSize    : "0.875rem",
    fontWeight  : 600,
    color       : "#111827",
    margin      : "0 0 3px",
    whiteSpace  : "nowrap",
    overflow    : "hidden",
    textOverflow: "ellipsis",
  },
  activitySub: {
    fontSize: "0.75rem",
    color   : "#9ca3af",
    margin  : 0,
  },
  activityRight: {
    display      : "flex",
    flexDirection: "column",
    alignItems   : "flex-end",
    gap          : "4px",
    flexShrink   : 0,
  },
  activityPrice: {
    fontSize  : "0.82rem",
    fontWeight: 700,
    color     : "#16a34a",
    margin    : 0,
  },
  emptyText: {
    color    : "#9ca3af",
    fontSize : "0.875rem",
    textAlign: "center",
    padding  : "20px 0",
  },

  // Quick actions card
  quickActionsCard: {
    background  : "#fff",
    borderRadius: "16px",
    border      : "1px solid #e8eef8",
    padding     : "24px",
    boxShadow   : "0 2px 16px rgba(15,76,117,0.07)",
    display     : "flex",
    flexDirection: "column",
    gap         : "16px",
  },
  quickActionsList: {
    display      : "flex",
    flexDirection: "column",
    gap          : "10px",
  },
  quickAction: {
    display    : "flex",
    alignItems : "center",
    gap        : "12px",
    padding    : "12px 14px",
    background : "#f8faff",
    border     : "1px solid #e8eef8",
    borderRadius: "12px",
    cursor     : "pointer",
    fontFamily : "'DM Sans', sans-serif",
    transition : "all 0.2s",
    textAlign  : "left",
    width      : "100%",
  },
  quickActionIcon: {
    width         : "36px",
    height        : "36px",
    borderRadius  : "8px",
    display       : "flex",
    alignItems    : "center",
    justifyContent: "center",
    fontSize      : "1.1rem",
    flexShrink    : 0,
  },
  quickActionText: { flex: 1 },
  quickActionLabel: {
    fontSize  : "0.875rem",
    fontWeight: 600,
    color     : "#111827",
    margin    : "0 0 2px",
  },
  quickActionDesc: {
    fontSize: "0.75rem",
    color   : "#9ca3af",
    margin  : 0,
  },

  // Breakdown bar
  breakdownWrap: {
    background  : "#f8faff",
    borderRadius: "12px",
    border      : "1px solid #e8eef8",
    padding     : "16px",
  },
  breakdownTitle: {
    fontSize  : "0.78rem",
    fontWeight: 600,
    color     : "#6b7280",
    margin    : "0 0 10px",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
  },
  breakdownBar: {
    height      : "8px",
    borderRadius: "99px",
    overflow    : "hidden",
    background  : "#e5e7eb",
    display     : "flex",
    marginBottom: "12px",
  },
  breakdownSegment: {
    height    : "100%",
    transition: "width 0.5s ease",
  },
  breakdownLegend: {
    display            : "grid",
    gridTemplateColumns: "1fr 1fr",
    gap                : "6px",
  },
  legendItem: {
    display   : "flex",
    alignItems: "center",
    gap       : "6px",
  },
  legendDot: {
    width       : "8px",
    height      : "8px",
    borderRadius: "50%",
    flexShrink  : 0,
  },
  legendLabel: {
    fontSize: "0.75rem",
    color   : "#6b7280",
    flex    : 1,
  },
  legendVal: {
    fontSize  : "0.78rem",
    fontWeight: 700,
    color     : "#374151",
  },
};

export default AdminDashboard;