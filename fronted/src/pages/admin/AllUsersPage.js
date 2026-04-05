import { useState, useEffect, useCallback } from "react";
import {
  getAllUsersApi,
  getUserByIdApi,
  deleteUserApi,
} from "../../api/userApi";
import StatusBadge from "../../components/common/StatusBadge";
import Loader      from "../../components/common/Loader";

const ROLES = ["ALL", "CUSTOMER", "PROVIDER", "ADMIN"];

const AllUsersPage = () => {
  const [users,       setUsers]       = useState([]);
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState("");
  const [success,     setSuccess]     = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter,  setRoleFilter]  = useState("ALL");
  const [selectedUser, setSelectedUser] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [deletingId,  setDeletingId]  = useState(null);

  // ── Fetch all users ──
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await getAllUsersApi();
      setUsers(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch users.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  // ── Fetch single user detail ──
  const handleViewUser = async (userId) => {
    setDetailLoading(true);
    try {
      const { data } = await getUserByIdApi(userId);
      setSelectedUser(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch user.");
    } finally {
      setDetailLoading(false);
    }
  };

  // ── Delete user ──
  const handleDelete = async (userId, userName) => {
    if (!window.confirm(
      `Are you sure you want to delete "${userName}"? This cannot be undone.`
    )) return;

    setDeletingId(userId);
    setError("");
    setSuccess("");
    try {
      await deleteUserApi(userId);
      setUsers((prev) => prev.filter((u) => u._id !== userId));
      if (selectedUser?._id === userId) setSelectedUser(null);
      setSuccess(`User "${userName}" deleted successfully.`);
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete user.");
    } finally {
      setDeletingId(null);
    }
  };

  // ── Derived stats ──
  const stats = {
    total    : users.length,
    customers: users.filter((u) => u.role === "CUSTOMER").length,
    providers: users.filter((u) => u.role === "PROVIDER").length,
    admins   : users.filter((u) => u.role === "ADMIN").length,
    verified : users.filter((u) => u.isVerified).length,
  };

  // ── Filtered users ──
  const filteredUsers = users.filter((u) => {
    const matchRole = roleFilter === "ALL" || u.role === roleFilter;
    const q = searchQuery.toLowerCase();
    const matchSearch =
      !q ||
      u.name?.toLowerCase().includes(q)  ||
      u.email?.toLowerCase().includes(q) ||
      u.phone?.toLowerCase().includes(q) ||
      u.place?.toLowerCase().includes(q);
    return matchRole && matchSearch;
  });

  if (loading) return <Loader />;

  return (
    <div style={s.page}>
      <div style={s.inner}>

        {/* ── Header ── */}
        <div style={s.header}>
          <div>
            <h1 style={s.title}>All Users</h1>
            <p style={s.subtitle}>
              Manage every user account on the platform.
            </p>
          </div>
          <button style={s.refreshBtn} onClick={fetchUsers}>
            🔄 Refresh
          </button>
        </div>

        {/* ── Stats ── */}
        <div style={s.statsRow}>
          {[
            { label: "Total",     value: stats.total,     color: "#0f4c75", bg: "#e0f2fe" },
            { label: "Customers", value: stats.customers, color: "#0284c7", bg: "#e0f2fe" },
            { label: "Providers", value: stats.providers, color: "#7c3aed", bg: "#f5f3ff" },
            { label: "Admins",    value: stats.admins,    color: "#b45309", bg: "#fffbeb" },
            { label: "Verified",  value: stats.verified,  color: "#16a34a", bg: "#f0fdf4" },
          ].map((stat) => (
            <div key={stat.label} style={s.statPill}>
              <span style={{ ...s.statPillVal, color: stat.color }}>
                {stat.value}
              </span>
              <span style={s.statPillLabel}>{stat.label}</span>
            </div>
          ))}
        </div>

        {/* ── Feedback ── */}
        {error   && <div style={s.errorBox}>⚠ {error}</div>}
        {success && <div style={s.successBox}>✅ {success}</div>}

        {/* ── Filters ── */}
        <div style={s.filtersWrap}>
          <div style={s.searchWrap}>
            <span style={s.searchIcon}>🔍</span>
            <input
              style={s.searchInput}
              type="text"
              placeholder="Search by name, email, phone, city..."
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

          <div style={s.filterRow}>
            <span style={s.filterLabel}>Role:</span>
            <div style={s.filterBtns}>
              {ROLES.map((role) => (
                <button
                  key={role}
                  style={{
                    ...s.filterBtn,
                    ...(roleFilter === role ? s.filterBtnActive : {}),
                  }}
                  onClick={() => setRoleFilter(role)}
                >
                  {role === "ALL" ? (
                    "All"
                  ) : (
                    <StatusBadge status={role} type="role" size="sm" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ── Results count ── */}
        <div style={s.resultsRow}>
          <p style={s.resultsText}>
            Showing <strong>{filteredUsers.length}</strong> of{" "}
            <strong>{stats.total}</strong> users
          </p>
        </div>

        {/* ── Main content: Table + Detail Panel ── */}
        <div style={s.contentRow}>

          {/* ── Users Table ── */}
          <div style={s.tableWrap}>
            {filteredUsers.length === 0 ? (
              <div style={s.emptyState}>
                <span style={s.emptyIcon}>👥</span>
                <p style={s.emptyTitle}>No users found</p>
                <p style={s.emptyText}>Try adjusting your filters.</p>
              </div>
            ) : (
              <div style={s.userList}>
                {filteredUsers.map((user) => (
                  <div
                    key={user._id}
                    style={{
                      ...s.userRow,
                      ...(selectedUser?._id === user._id
                        ? s.userRowActive
                        : {}),
                    }}
                  >
                    {/* Avatar + info */}
                    <div style={s.userLeft}>
                      <div style={{
                        ...s.userAvatar,
                        background: getRoleGradient(user.role),
                      }}>
                        {user.name?.charAt(0).toUpperCase()}
                      </div>
                      <div style={s.userInfo}>
                        <p style={s.userName}>{user.name}</p>
                        <p style={s.userEmail}>{user.email}</p>
                        <div style={s.userMeta}>
                          <span style={s.userMetaItem}>📱 {user.phone}</span>
                          <span style={s.userMetaItem}>📍 {user.place}</span>
                        </div>
                      </div>
                    </div>

                    {/* Right: badge + actions */}
                    <div style={s.userRight}>
                      <StatusBadge status={user.role} type="role" size="sm" />

                      {user.isVerified && (
                        <span style={s.verifiedBadge}>✓ Verified</span>
                      )}

                      <span style={s.joinDate}>
                        Joined{" "}
                        {new Date(user.createdAt).toLocaleDateString("en-IN", {
                          month: "short",
                          year : "numeric",
                        })}
                      </span>

                      <div style={s.userActions}>
                        <button
                          style={s.viewBtn}
                          onClick={() => handleViewUser(user._id)}
                        >
                          👁 View
                        </button>
                        {/* Prevent deleting admin accounts */}
                        {user.role !== "ADMIN" && (
                          <button
                            style={
                              deletingId === user._id
                                ? { ...s.deleteBtn, ...s.disabledBtn }
                                : s.deleteBtn
                            }
                            onClick={() => handleDelete(user._id, user.name)}
                            disabled={deletingId === user._id}
                          >
                            {deletingId === user._id
                              ? "Deleting..."
                              : "🗑 Delete"}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ── User Detail Panel ── */}
          {(selectedUser || detailLoading) && (
            <div style={s.detailPanel}>
              {detailLoading ? (
                <Loader variant="inline" text="Loading user..." />
              ) : (
                <>
                  {/* Panel Header */}
                  <div style={s.detailHeader}>
                    <p style={s.detailTitle}>User Details</p>
                    <button
                      style={s.detailClose}
                      onClick={() => setSelectedUser(null)}
                    >
                      ✕
                    </button>
                  </div>

                  {/* Avatar */}
                  <div style={s.detailAvatarWrap}>
                    <div style={{
                      ...s.detailAvatar,
                      background: getRoleGradient(selectedUser.role),
                    }}>
                      {selectedUser.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p style={s.detailName}>{selectedUser.name}</p>
                      <StatusBadge
                        status={selectedUser.role}
                        type="role"
                        size="sm"
                      />
                    </div>
                  </div>

                  <div style={s.detailDivider} />

                  {/* Detail fields */}
                  <div style={s.detailFields}>
                    {[
                      { icon: "✉",  label: "Email",  value: selectedUser.email   },
                      { icon: "📱", label: "Phone",  value: selectedUser.phone   },
                      { icon: "📍", label: "City",   value: selectedUser.place   },
                      { icon: "🔐", label: "Role",   value: selectedUser.role    },
                      {
                        icon : "✅",
                        label: "Verified",
                        value: selectedUser.isVerified ? "Yes" : "No",
                      },
                      {
                        icon : "📅",
                        label: "Joined",
                        value: new Date(selectedUser.createdAt)
                          .toLocaleDateString("en-IN", {
                            day: "numeric", month: "long", year: "numeric",
                          }),
                      },
                      {
                        icon : "🕐",
                        label: "Last Updated",
                        value: new Date(selectedUser.updatedAt)
                          .toLocaleDateString("en-IN", {
                            day: "numeric", month: "long", year: "numeric",
                          }),
                      },
                    ].map((field) => (
                      <div key={field.label} style={s.detailField}>
                        <span style={s.detailFieldIcon}>{field.icon}</span>
                        <div>
                          <p style={s.detailFieldLabel}>{field.label}</p>
                          <p style={s.detailFieldValue}>{field.value || "—"}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div style={s.detailDivider} />

                  {/* Delete from panel */}
                  {selectedUser.role !== "ADMIN" && (
                    <button
                      style={s.detailDeleteBtn}
                      onClick={() =>
                        handleDelete(selectedUser._id, selectedUser.name)
                      }
                      disabled={deletingId === selectedUser._id}
                    >
                      🗑 Delete This User
                    </button>
                  )}
                </>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

// ── Helpers ──
const getRoleGradient = (role) => ({
  CUSTOMER: "linear-gradient(135deg, #0284c7, #38bdf8)",
  PROVIDER: "linear-gradient(135deg, #7c3aed, #a78bfa)",
  ADMIN   : "linear-gradient(135deg, #b45309, #fbbf24)",
}[role] || "linear-gradient(135deg, #0f4c75, #1a6ea8)");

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
    gap         : "12px",
    flexWrap    : "wrap",
    marginBottom: "20px",
  },
  statPill: {
    background   : "#fff",
    border       : "1px solid #e8eef8",
    borderRadius : "12px",
    padding      : "12px 18px",
    display      : "flex",
    flexDirection: "column",
    alignItems   : "center",
    gap          : "3px",
    boxShadow    : "0 1px 8px rgba(15,76,117,0.06)",
    flex         : 1,
    minWidth     : "80px",
  },
  statPillVal: {
    fontFamily: "'Syne', sans-serif",
    fontSize  : "1.4rem",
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
    padding      : "20px",
    marginBottom : "20px",
    display      : "flex",
    flexDirection: "column",
    gap          : "14px",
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
    minWidth     : "36px",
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
  },
  filterBtnActive: {
    background: "#e0f2fe",
    border    : "1.5px solid #0f4c75",
    color     : "#0f4c75",
    fontWeight: 600,
  },

  resultsRow: { marginBottom: "16px" },
  resultsText: {
    fontSize: "0.875rem",
    color   : "#6b7280",
    margin  : 0,
  },

  // Content row
  contentRow: {
    display: "flex",
    gap    : "20px",
    alignItems: "flex-start",
  },
  tableWrap: {
    flex: 1,
    minWidth: 0,
  },

  // User list
  userList: {
    display      : "flex",
    flexDirection: "column",
    gap          : "10px",
  },
  userRow: {
    background  : "#fff",
    borderRadius: "14px",
    border      : "1px solid #e8eef8",
    padding     : "16px 20px",
    display     : "flex",
    alignItems  : "center",
    justifyContent: "space-between",
    gap         : "16px",
    boxShadow   : "0 2px 10px rgba(15,76,117,0.05)",
    transition  : "all 0.2s",
    flexWrap    : "wrap",
  },
  userRowActive: {
    border    : "1.5px solid #0f4c75",
    background: "#f0f9ff",
  },
  userLeft: {
    display  : "flex",
    alignItems: "center",
    gap      : "14px",
    minWidth : 0,
    flex     : 1,
  },
  userAvatar: {
    width         : "46px",
    height        : "46px",
    borderRadius  : "12px",
    color         : "#fff",
    display       : "flex",
    alignItems    : "center",
    justifyContent: "center",
    fontSize      : "1.1rem",
    fontWeight    : 700,
    flexShrink    : 0,
  },
  userInfo: { minWidth: 0, flex: 1 },
  userName: {
    fontSize    : "0.95rem",
    fontWeight  : 700,
    color       : "#111827",
    margin      : "0 0 3px",
    whiteSpace  : "nowrap",
    overflow    : "hidden",
    textOverflow: "ellipsis",
  },
  userEmail: {
    fontSize    : "0.8rem",
    color       : "#6b7280",
    margin      : "0 0 5px",
    whiteSpace  : "nowrap",
    overflow    : "hidden",
    textOverflow: "ellipsis",
  },
  userMeta: {
    display : "flex",
    gap     : "10px",
    flexWrap: "wrap",
  },
  userMetaItem: {
    fontSize: "0.75rem",
    color   : "#9ca3af",
  },
  userRight: {
    display   : "flex",
    alignItems: "center",
    gap       : "10px",
    flexWrap  : "wrap",
    flexShrink: 0,
  },
  verifiedBadge: {
    fontSize    : "0.72rem",
    fontWeight  : 600,
    color       : "#16a34a",
    background  : "#f0fdf4",
    border      : "1px solid #bbf7d0",
    borderRadius: "99px",
    padding     : "3px 10px",
  },
  joinDate: {
    fontSize: "0.75rem",
    color   : "#9ca3af",
  },
  userActions: {
    display: "flex",
    gap    : "8px",
  },
  viewBtn: {
    padding     : "7px 14px",
    background  : "#e0f2fe",
    color       : "#0284c7",
    border      : "1px solid #bae6fd",
    borderRadius: "8px",
    fontSize    : "0.8rem",
    fontWeight  : 600,
    cursor      : "pointer",
    fontFamily  : "'DM Sans', sans-serif",
    whiteSpace  : "nowrap",
  },
  deleteBtn: {
    padding     : "7px 14px",
    background  : "#fff1f2",
    color       : "#dc2626",
    border      : "1px solid #fecdd3",
    borderRadius: "8px",
    fontSize    : "0.8rem",
    fontWeight  : 600,
    cursor      : "pointer",
    fontFamily  : "'DM Sans', sans-serif",
    whiteSpace  : "nowrap",
  },
  disabledBtn: {
    opacity: 0.6,
    cursor : "not-allowed",
  },

  // Detail panel
  detailPanel: {
    width       : "300px",
    flexShrink  : 0,
    background  : "#fff",
    borderRadius: "16px",
    border      : "1px solid #e8eef8",
    padding     : "20px",
    boxShadow   : "0 4px 20px rgba(15,76,117,0.09)",
    position    : "sticky",
    top         : "80px",
  },
  detailHeader: {
    display       : "flex",
    justifyContent: "space-between",
    alignItems    : "center",
    marginBottom  : "16px",
  },
  detailTitle: {
    fontFamily: "'Syne', sans-serif",
    fontSize  : "0.95rem",
    fontWeight: 700,
    color     : "#0a0f1e",
    margin    : 0,
  },
  detailClose: {
    background  : "#f1f5f9",
    border      : "none",
    borderRadius: "6px",
    width       : "28px",
    height      : "28px",
    cursor      : "pointer",
    fontSize    : "0.8rem",
    color       : "#6b7280",
    display     : "flex",
    alignItems  : "center",
    justifyContent: "center",
  },
  detailAvatarWrap: {
    display  : "flex",
    alignItems: "center",
    gap      : "14px",
    marginBottom: "4px",
  },
  detailAvatar: {
    width         : "52px",
    height        : "52px",
    borderRadius  : "14px",
    color         : "#fff",
    display       : "flex",
    alignItems    : "center",
    justifyContent: "center",
    fontSize      : "1.3rem",
    fontWeight    : 700,
    flexShrink    : 0,
  },
  detailName: {
    fontFamily: "'Syne', sans-serif",
    fontSize  : "1rem",
    fontWeight: 700,
    color     : "#0a0f1e",
    margin    : "0 0 6px",
  },
  detailDivider: {
    height    : "1px",
    background: "#f1f5f9",
    margin    : "16px 0",
  },
  detailFields: {
    display      : "flex",
    flexDirection: "column",
    gap          : "12px",
  },
  detailField: {
    display  : "flex",
    alignItems: "flex-start",
    gap      : "10px",
  },
  detailFieldIcon: {
    fontSize  : "1rem",
    marginTop : "1px",
    flexShrink: 0,
    width     : "20px",
  },
  detailFieldLabel: {
    fontSize     : "0.7rem",
    color        : "#9ca3af",
    fontWeight   : 500,
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    margin       : "0 0 2px",
  },
  detailFieldValue: {
    fontSize  : "0.875rem",
    color     : "#111827",
    fontWeight: 500,
    margin    : 0,
  },
  detailDeleteBtn: {
    width       : "100%",
    padding     : "11px",
    background  : "#fff1f2",
    color       : "#dc2626",
    border      : "1px solid #fecdd3",
    borderRadius: "10px",
    fontSize    : "0.875rem",
    fontWeight  : 600,
    cursor      : "pointer",
    fontFamily  : "'DM Sans', sans-serif",
  },

  // Empty state
  emptyState: {
    textAlign : "center",
    padding   : "60px 20px",
    background: "#fff",
    borderRadius: "16px",
    border    : "1px solid #e8eef8",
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

export default AllUsersPage;