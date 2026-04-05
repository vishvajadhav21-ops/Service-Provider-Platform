import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

// ── Nav links per role ──
const NAV_LINKS = {
  CUSTOMER: [
    { label: "Browse Services", path: "/home",        icon: "🔍" },
    { label: "My Bookings",     path: "/my-bookings", icon: "📅" },
  ],
  PROVIDER: [
    { label: "Dashboard",  path: "/provider/dashboard", icon: "📊" },
    { label: "My Services",path: "/provider/services",  icon: "🛠"  },
    { label: "Bookings",   path: "/provider/bookings",  icon: "📅" },
  ],
  ADMIN: [
    { label: "Dashboard", path: "/admin/dashboard", icon: "📊" },
    { label: "Users",     path: "/admin/users",     icon: "👥" },
    { label: "Services",  path: "/admin/services",  icon: "🛠"  },
    { label: "Bookings",  path: "/admin/bookings",  icon: "📅" },
  ],
};

const ROLE_CONFIG = {
  CUSTOMER: { label: "Customer", color: "#0284c7", bg: "#e0f2fe", border: "#bae6fd" },
  PROVIDER: { label: "Provider", color: "#7c3aed", bg: "#f5f3ff", border: "#ddd6fe" },
  ADMIN   : { label: "Admin",    color: "#b45309", bg: "#fffbeb", border: "#fde68a" },
};

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();
  const [menuOpen,    setMenuOpen]    = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const links      = NAV_LINKS[user?.role] || [];
  const roleConfig = ROLE_CONFIG[user?.role];
  const isActive   = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate("/login");
    setMenuOpen(false);
    setProfileOpen(false);
  };

  // ── Hide navbar on auth pages ──
  const isAuthPage = ["/login", "/register"].includes(location.pathname);
  if (isAuthPage) return null;

  return (
    <>
      <nav style={s.nav}>
        <div style={s.inner}>

          {/* ── Logo ── */}
          <Link
            to={
              user?.role === "ADMIN"    ? "/admin/dashboard"    :
              user?.role === "PROVIDER" ? "/provider/dashboard" :
              "/home"
            }
            style={s.logo}
          >
            <span style={s.logoIcon}>⚡</span>
            <span style={s.logoText}>ServeHub</span>
          </Link>

          {/* ── Desktop Nav Links ── */}
          {isAuthenticated && (
            <div style={s.desktopLinks}>
              {links.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  style={{
                    ...s.navLink,
                    ...(isActive(link.path) ? s.navLinkActive : {}),
                  }}
                >
                  <span style={s.navLinkIcon}>{link.icon}</span>
                  {link.label}
                  {isActive(link.path) && <span style={s.activeDot} />}
                </Link>
              ))}
            </div>
          )}

          {/* ── Right Side ── */}
          <div style={s.rightSide}>
            {isAuthenticated ? (
              <>
                {/* Role badge */}
                {roleConfig && (
                  <span
                    style={{
                      ...s.roleBadge,
                      color     : roleConfig.color,
                      background: roleConfig.bg,
                      border    : `1px solid ${roleConfig.border}`,
                    }}
                  >
                    {roleConfig.label}
                  </span>
                )}

                {/* Profile dropdown */}
                <div style={s.profileWrap}>
                  <button
                    style={s.avatarBtn}
                    onClick={() => {
                      setProfileOpen((p) => !p);
                      setMenuOpen(false);
                    }}
                  >
                    {/* Avatar circle with first letter */}
                    <span style={s.avatar}>
                      {user?.name?.charAt(0).toUpperCase()}
                    </span>
                    <div style={s.avatarInfo}>
                      <span style={s.avatarName}>{user?.name}</span>
                      <span style={s.avatarEmail}>{user?.email}</span>
                    </div>
                    <span style={{
                      ...s.chevron,
                      transform: profileOpen ? "rotate(180deg)" : "rotate(0deg)"
                    }}>
                      ▾
                    </span>
                  </button>

                  {/* Dropdown menu */}
                  {profileOpen && (
                    <div style={s.dropdown}>
                      {/* User info header */}
                      <div style={s.dropdownHeader}>
                        <span style={s.dropdownAvatar}>
                          {user?.name?.charAt(0).toUpperCase()}
                        </span>
                        <div>
                          <p style={s.dropdownName}>{user?.name}</p>
                          <p style={s.dropdownEmail}>{user?.email}</p>
                          <p style={s.dropdownPlace}>📍 {user?.place}</p>
                        </div>
                      </div>

                      <div style={s.dropdownDivider} />

                      {/* Profile link */}
                      <Link
                        to="/profile"
                        style={s.dropdownItem}
                        onClick={() => setProfileOpen(false)}
                      >
                        <span>👤</span>
                        <span>My Profile</span>
                      </Link>

                      {/* Role-specific quick links */}
                      {user?.role === "CUSTOMER" && (
                        <Link
                          to="/my-bookings"
                          style={s.dropdownItem}
                          onClick={() => setProfileOpen(false)}
                        >
                          <span>📅</span>
                          <span>My Bookings</span>
                        </Link>
                      )}
                      {user?.role === "PROVIDER" && (
                        <Link
                          to="/provider/services"
                          style={s.dropdownItem}
                          onClick={() => setProfileOpen(false)}
                        >
                          <span>🛠</span>
                          <span>My Services</span>
                        </Link>
                      )}

                      <div style={s.dropdownDivider} />

                      {/* Logout */}
                      <button
                        style={s.dropdownLogout}
                        onClick={handleLogout}
                      >
                        <span>🚪</span>
                        <span>Sign Out</span>
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              // Not logged in
              <div style={s.authBtns}>
                <Link to="/login"    style={s.loginBtn}>Sign In</Link>
                <Link to="/register" style={s.registerBtn}>Get Started</Link>
              </div>
            )}

            {/* ── Mobile hamburger ── */}
            {isAuthenticated && (
              <button
                style={s.hamburger}
                onClick={() => {
                  setMenuOpen((p) => !p);
                  setProfileOpen(false);
                }}
              >
                <span style={{
                  ...s.hamburgerLine,
                  transform: menuOpen ? "rotate(45deg) translate(5px,5px)" : "none"
                }} />
                <span style={{
                  ...s.hamburgerLine,
                  opacity  : menuOpen ? 0 : 1,
                  transform: menuOpen ? "translateX(-10px)" : "none",
                }} />
                <span style={{
                  ...s.hamburgerLine,
                  transform: menuOpen ? "rotate(-45deg) translate(5px,-5px)" : "none"
                }} />
              </button>
            )}
          </div>
        </div>

        {/* ── Mobile Menu ── */}
        {menuOpen && isAuthenticated && (
          <div style={s.mobileMenu}>

            {/* User info */}
            <div style={s.mobileUserInfo}>
              <span style={s.mobileAvatar}>
                {user?.name?.charAt(0).toUpperCase()}
              </span>
              <div>
                <p style={s.mobileUserName}>{user?.name}</p>
                <p style={s.mobileUserEmail}>{user?.email}</p>
              </div>
              {roleConfig && (
                <span style={{
                  ...s.roleBadge,
                  color     : roleConfig.color,
                  background: roleConfig.bg,
                  border    : `1px solid ${roleConfig.border}`,
                  marginLeft: "auto",
                }}>
                  {roleConfig.label}
                </span>
              )}
            </div>

            <div style={s.mobileDivider} />

            {/* Nav links */}
            {links.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                style={{
                  ...s.mobileLink,
                  ...(isActive(link.path) ? s.mobileLinkActive : {}),
                }}
                onClick={() => setMenuOpen(false)}
              >
                <span style={s.mobileLinkIcon}>{link.icon}</span>
                {link.label}
                {isActive(link.path) && (
                  <span style={s.mobileActiveDot}>●</span>
                )}
              </Link>
            ))}

            <div style={s.mobileDivider} />

            <Link
              to="/profile"
              style={s.mobileLink}
              onClick={() => setMenuOpen(false)}
            >
              <span style={s.mobileLinkIcon}>👤</span>
              My Profile
            </Link>

            <button style={s.mobileLogout} onClick={handleLogout}>
              <span>🚪</span>
              Sign Out
            </button>
          </div>
        )}
      </nav>

      {/* ── Click outside to close dropdown ── */}
      {(profileOpen || menuOpen) && (
        <div
          style={s.overlay}
          onClick={() => {
            setProfileOpen(false);
            setMenuOpen(false);
          }}
        />
      )}
    </>
  );
};

// ── Styles ──
const s = {
  nav: {
    position       : "sticky",
    top            : 0,
    zIndex         : 1000,
    background     : "rgba(255,255,255,0.92)",
    backdropFilter : "blur(12px)",
    borderBottom   : "1px solid #e8eef8",
    boxShadow      : "0 2px 20px rgba(15,76,117,0.07)",
    fontFamily     : "'DM Sans', sans-serif",
  },
  inner: {
    maxWidth      : "1200px",
    margin        : "0 auto",
    padding       : "0 24px",
    height        : "66px",
    display       : "flex",
    alignItems    : "center",
    justifyContent: "space-between",
    gap           : "24px",
  },

  // Logo
  logo: {
    display       : "flex",
    alignItems    : "center",
    gap           : "8px",
    textDecoration: "none",
    flexShrink    : 0,
  },
  logoIcon: {
    fontSize: "1.5rem",
    filter  : "drop-shadow(0 0 8px rgba(244,162,97,0.7))",
  },
  logoText: {
    fontFamily   : "'Syne', sans-serif",
    fontSize     : "1.3rem",
    fontWeight   : 800,
    color        : "#0a0f1e",
    letterSpacing: "0.02em",
  },

  // Desktop links
  desktopLinks: {
    display   : "flex",
    alignItems: "center",
    gap       : "4px",
    flex      : 1,
    justifyContent: "center",
  },
  navLink: {
    display       : "flex",
    alignItems    : "center",
    gap           : "6px",
    padding       : "8px 14px",
    borderRadius  : "10px",
    textDecoration: "none",
    fontSize      : "0.9rem",
    fontWeight    : 500,
    color         : "#6b7280",
    transition    : "all 0.2s",
    position      : "relative",
    whiteSpace    : "nowrap",
  },
  navLinkActive: {
    color     : "#0f4c75",
    background: "#e0f2fe",
    fontWeight: 600,
  },
  navLinkIcon: {
    fontSize: "0.95rem",
  },
  activeDot: {
    position    : "absolute",
    bottom      : "4px",
    left        : "50%",
    transform   : "translateX(-50%)",
    width       : "4px",
    height      : "4px",
    borderRadius: "50%",
    background  : "#0f4c75",
  },

  // Right side
  rightSide: {
    display   : "flex",
    alignItems: "center",
    gap       : "12px",
    flexShrink: 0,
  },

  // Role badge
  roleBadge: {
    fontSize     : "0.7rem",
    fontWeight   : 700,
    borderRadius : "99px",
    padding      : "4px 10px",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    whiteSpace   : "nowrap",
  },

  // Profile
  profileWrap: {
    position: "relative",
  },
  avatarBtn: {
    display    : "flex",
    alignItems : "center",
    gap        : "10px",
    background : "transparent",
    border     : "1.5px solid #e5e7eb",
    borderRadius: "12px",
    padding    : "6px 12px 6px 6px",
    cursor     : "pointer",
    transition : "all 0.2s",
    fontFamily : "'DM Sans', sans-serif",
  },
  avatar: {
    width          : "32px",
    height         : "32px",
    borderRadius   : "8px",
    background     : "linear-gradient(135deg, #0f4c75, #1a6ea8)",
    color          : "#fff",
    display        : "flex",
    alignItems     : "center",
    justifyContent : "center",
    fontSize       : "0.85rem",
    fontWeight     : 700,
    flexShrink     : 0,
  },
  avatarInfo: {
    display      : "flex",
    flexDirection: "column",
    textAlign    : "left",
  },
  avatarName: {
    fontSize  : "0.82rem",
    fontWeight: 600,
    color     : "#111827",
    lineHeight: 1.2,
  },
  avatarEmail: {
    fontSize: "0.72rem",
    color   : "#9ca3af",
  },
  chevron: {
    fontSize  : "0.7rem",
    color     : "#9ca3af",
    transition: "transform 0.2s",
  },

  // Dropdown
  dropdown: {
    position    : "absolute",
    top         : "calc(100% + 10px)",
    right       : 0,
    background  : "#fff",
    border      : "1px solid #e8eef8",
    borderRadius: "16px",
    boxShadow   : "0 8px 32px rgba(15,76,117,0.13)",
    minWidth    : "240px",
    overflow    : "hidden",
    zIndex      : 100,
    animation   : "fadeUp 0.2s ease both",
  },
  dropdownHeader: {
    display   : "flex",
    alignItems: "center",
    gap       : "12px",
    padding   : "16px",
    background: "#f8faff",
  },
  dropdownAvatar: {
    width         : "40px",
    height        : "40px",
    borderRadius  : "10px",
    background    : "linear-gradient(135deg, #0f4c75, #1a6ea8)",
    color         : "#fff",
    display       : "flex",
    alignItems    : "center",
    justifyContent: "center",
    fontSize      : "1rem",
    fontWeight    : 700,
    flexShrink    : 0,
  },
  dropdownName: {
    fontSize  : "0.9rem",
    fontWeight: 700,
    color     : "#0a0f1e",
    margin    : "0 0 2px",
  },
  dropdownEmail: {
    fontSize: "0.78rem",
    color   : "#6b7280",
    margin  : "0 0 2px",
  },
  dropdownPlace: {
    fontSize: "0.75rem",
    color   : "#9ca3af",
    margin  : 0,
  },
  dropdownDivider: {
    height    : "1px",
    background: "#f1f5f9",
  },
  dropdownItem: {
    display       : "flex",
    alignItems    : "center",
    gap           : "10px",
    padding       : "12px 16px",
    fontSize      : "0.875rem",
    fontWeight    : 500,
    color         : "#374151",
    textDecoration: "none",
    transition    : "background 0.15s",
    cursor        : "pointer",
  },
  dropdownLogout: {
    display    : "flex",
    alignItems : "center",
    gap        : "10px",
    padding    : "12px 16px",
    fontSize   : "0.875rem",
    fontWeight : 600,
    color      : "#dc2626",
    background : "transparent",
    border     : "none",
    width      : "100%",
    textAlign  : "left",
    cursor     : "pointer",
    fontFamily : "'DM Sans', sans-serif",
    transition : "background 0.15s",
  },

  // Auth buttons (not logged in)
  authBtns: {
    display: "flex",
    gap    : "10px",
  },
  loginBtn: {
    padding       : "9px 18px",
    background    : "transparent",
    color         : "#0f4c75",
    border        : "1.5px solid #0f4c75",
    borderRadius  : "10px",
    fontSize      : "0.875rem",
    fontWeight    : 600,
    textDecoration: "none",
    whiteSpace    : "nowrap",
  },
  registerBtn: {
    padding       : "9px 18px",
    background    : "linear-gradient(135deg, #0f4c75, #1a6ea8)",
    color         : "#fff",
    border        : "none",
    borderRadius  : "10px",
    fontSize      : "0.875rem",
    fontWeight    : 600,
    textDecoration: "none",
    whiteSpace    : "nowrap",
  },

  // Hamburger
  hamburger: {
    display      : "none",
    flexDirection: "column",
    gap          : "5px",
    background   : "transparent",
    border       : "none",
    cursor       : "pointer",
    padding      : "6px",
    borderRadius : "8px",
  },
  hamburgerLine: {
    width       : "22px",
    height      : "2px",
    background  : "#374151",
    borderRadius: "2px",
    transition  : "all 0.25s",
    display     : "block",
  },

  // Mobile menu
  mobileMenu: {
    background  : "#fff",
    borderTop   : "1px solid #e8eef8",
    padding     : "16px",
    display     : "flex",
    flexDirection: "column",
    gap         : "4px",
  },
  mobileUserInfo: {
    display   : "flex",
    alignItems: "center",
    gap       : "12px",
    padding   : "8px 0 14px",
  },
  mobileAvatar: {
    width         : "40px",
    height        : "40px",
    borderRadius  : "10px",
    background    : "linear-gradient(135deg, #0f4c75, #1a6ea8)",
    color         : "#fff",
    display       : "flex",
    alignItems    : "center",
    justifyContent: "center",
    fontSize      : "1rem",
    fontWeight    : 700,
    flexShrink    : 0,
  },
  mobileUserName: {
    fontSize  : "0.9rem",
    fontWeight: 700,
    color     : "#0a0f1e",
    margin    : "0 0 2px",
  },
  mobileUserEmail: {
    fontSize: "0.78rem",
    color   : "#6b7280",
    margin  : 0,
  },
  mobileDivider: {
    height    : "1px",
    background: "#f1f5f9",
    margin    : "8px 0",
  },
  mobileLink: {
    display       : "flex",
    alignItems    : "center",
    gap           : "10px",
    padding       : "12px 14px",
    borderRadius  : "10px",
    textDecoration: "none",
    fontSize      : "0.9rem",
    fontWeight    : 500,
    color         : "#374151",
    transition    : "all 0.2s",
  },
  mobileLinkActive: {
    background: "#e0f2fe",
    color     : "#0f4c75",
    fontWeight: 600,
  },
  mobileLinkIcon: {
    fontSize: "1rem",
  },
  mobileActiveDot: {
    fontSize  : "0.5rem",
    color     : "#0f4c75",
    marginLeft: "auto",
  },
  mobileLogout: {
    display    : "flex",
    alignItems : "center",
    gap        : "10px",
    padding    : "12px 14px",
    background : "#fff1f2",
    color      : "#dc2626",
    border     : "1px solid #fecdd3",
    borderRadius: "10px",
    fontSize   : "0.9rem",
    fontWeight : 600,
    cursor     : "pointer",
    fontFamily : "'DM Sans', sans-serif",
    marginTop  : "4px",
    width      : "100%",
    textAlign  : "left",
  },

  // Overlay
  overlay: {
    position: "fixed",
    inset   : 0,
    zIndex  : 999,
  },
};

// ── Inject responsive styles once ──
const responsiveStyles = document.createElement("style");
responsiveStyles.innerHTML = `
  @media (max-width: 768px) {
    .navbar-desktop-links { display: none !important; }
    .navbar-hamburger      { display: flex !important; }
    .navbar-role-badge     { display: none !important; }
    .navbar-avatar-info    { display: none !important; }
  }
`;
if (!document.head.querySelector("#navbar-responsive")) {
  responsiveStyles.id = "navbar-responsive";
  document.head.appendChild(responsiveStyles);
}

export default Navbar;