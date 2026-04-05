import { useAuth } from "../../hooks/useAuth";
import { Link } from "react-router-dom";

const CATEGORIES = [
  { label: "Electrician", icon: "⚡" },
  { label: "Plumber",     icon: "🔧" },
  { label: "Tutor",       icon: "📚" },
  { label: "Cleaner",     icon: "🧹" },
];

const Footer = () => {
  const { isAuthenticated, isCustomer, isProvider, isAdmin } = useAuth();

  return (
    <footer style={s.footer}>

      {/* ── Top wave divider ── */}
      <div style={s.waveDivider}>
        <svg viewBox="0 0 1440 60" style={{ display: "block", width: "100%" }}>
          <path
            fill="#0a0f1e"
            d="M0,30 C360,60 1080,0 1440,30 L1440,60 L0,60 Z"
          />
        </svg>
      </div>

      <div style={s.inner}>

        {/* ── Row 1: Brand + Links ── */}
        <div style={s.topRow}>

          {/* Brand */}
          <div style={s.brand}>
            <div style={s.brandTop}>
              <span style={s.brandIcon}>⚡</span>
              <span style={s.brandName}>ServeHub</span>
            </div>
            <p style={s.brandTagline}>
              Connecting trusted service providers with customers across your city.
            </p>
            <div style={s.socialRow}>
              {["𝕏", "in", "f"].map((icon, i) => (
                <a key={i} href="#" style={s.socialBtn}>{icon}</a>
              ))}
            </div>
          </div>

          {/* Quick Links — changes based on role */}
          <div style={s.linkCol}>
            <p style={s.colTitle}>Quick Links</p>
            {!isAuthenticated && (
              <>
                <Link to="/login"    style={s.footerLink}>Sign In</Link>
                <Link to="/register" style={s.footerLink}>Create Account</Link>
              </>
            )}
            {isCustomer && (
              <>
                <Link to="/home"         style={s.footerLink}>Browse Services</Link>
                <Link to="/my-bookings"  style={s.footerLink}>My Bookings</Link>
              </>
            )}
            {isProvider && (
              <>
                <Link to="/provider/dashboard" style={s.footerLink}>Dashboard</Link>
                <Link to="/provider/services"  style={s.footerLink}>My Services</Link>
                <Link to="/provider/bookings"  style={s.footerLink}>Bookings</Link>
              </>
            )}
            {isAdmin && (
              <>
                <Link to="/admin/dashboard" style={s.footerLink}>Admin Dashboard</Link>
                <Link to="/admin/users"     style={s.footerLink}>All Users</Link>
                <Link to="/admin/services"  style={s.footerLink}>All Services</Link>
                <Link to="/admin/bookings"  style={s.footerLink}>All Bookings</Link>
              </>
            )}
          </div>

          {/* Categories */}
          <div style={s.linkCol}>
            <p style={s.colTitle}>Services</p>
            {CATEGORIES.map((cat) => (
              <span key={cat.label} style={s.catLink}>
                {cat.icon} {cat.label}
              </span>
            ))}
          </div>

          {/* Contact */}
          <div style={s.linkCol}>
            <p style={s.colTitle}>Contact</p>
            <p style={s.contactItem}>📧 support@servehub.in</p>
            <p style={s.contactItem}>📞 +91 98765 43210</p>
            <p style={s.contactItem}>📍 Pune, Maharashtra</p>
            <div style={s.statusBadge}>
              <span style={s.statusDot} />
              <span style={s.statusText}>All systems operational</span>
            </div>
          </div>

        </div>

        {/* ── Divider ── */}
        <div style={s.divider} />

        {/* ── Bottom row ── */}
        <div style={s.bottomRow}>
          <p style={s.copyright}>
            © {new Date().getFullYear()} ServeHub. All rights reserved.
          </p>
          <div style={s.bottomLinks}>
            <a href="#" style={s.bottomLink}>Privacy Policy</a>
            <span style={s.dot}>·</span>
            <a href="#" style={s.bottomLink}>Terms of Service</a>
            <span style={s.dot}>·</span>
            <a href="#" style={s.bottomLink}>Help Center</a>
          </div>
        </div>

      </div>
    </footer>
  );
};

// ── Styles ──
const s = {
  footer: {
    background: "#0a0f1e",
    fontFamily: "'DM Sans', sans-serif",
    marginTop : "auto",
  },

  // Wave
  waveDivider: {
    lineHeight: 0,
    background: "#f8faff",
  },

  inner: {
    maxWidth: "1200px",
    margin  : "0 auto",
    padding : "56px 32px 32px",
  },

  // Top row
  topRow: {
    display            : "grid",
    gridTemplateColumns: "2fr 1fr 1fr 1.4fr",
    gap                : "40px",
  },

  // Brand
  brand: {
    display      : "flex",
    flexDirection: "column",
    gap          : "14px",
  },
  brandTop: {
    display   : "flex",
    alignItems: "center",
    gap       : "10px",
  },
  brandIcon: {
    fontSize: "1.8rem",
    filter  : "drop-shadow(0 0 12px rgba(244,162,97,0.8))",
  },
  brandName: {
    fontFamily   : "'Syne', sans-serif",
    fontSize     : "1.5rem",
    fontWeight   : 800,
    color        : "#f0f4ff",
    letterSpacing: "0.02em",
  },
  brandTagline: {
    fontSize  : "0.875rem",
    color     : "rgba(240,244,255,0.5)",
    lineHeight: 1.7,
    maxWidth  : "280px",
    margin    : 0,
  },
  socialRow: {
    display: "flex",
    gap    : "10px",
  },
  socialBtn: {
    width          : "36px",
    height         : "36px",
    borderRadius   : "8px",
    background     : "rgba(255,255,255,0.07)",
    border         : "1px solid rgba(255,255,255,0.1)",
    display        : "flex",
    alignItems     : "center",
    justifyContent : "center",
    color          : "rgba(240,244,255,0.6)",
    fontSize       : "0.85rem",
    fontWeight     : 700,
    textDecoration : "none",
    transition     : "all 0.2s",
    cursor         : "pointer",
  },

  // Link columns
  linkCol: {
    display      : "flex",
    flexDirection: "column",
    gap          : "10px",
  },
  colTitle: {
    fontFamily   : "'Syne', sans-serif",
    fontSize     : "0.78rem",
    fontWeight   : 700,
    color        : "#f4a261",
    textTransform: "uppercase",
    letterSpacing: "0.1em",
    margin       : "0 0 4px",
  },
  footerLink: {
    fontSize      : "0.875rem",
    color         : "rgba(240,244,255,0.55)",
    textDecoration: "none",
    transition    : "color 0.2s",
    cursor        : "pointer",
  },
  catLink: {
    fontSize: "0.875rem",
    color   : "rgba(240,244,255,0.55)",
    cursor  : "default",
  },

  // Contact
  contactItem: {
    fontSize: "0.875rem",
    color   : "rgba(240,244,255,0.55)",
    margin  : 0,
  },
  statusBadge: {
    display    : "flex",
    alignItems : "center",
    gap        : "7px",
    marginTop  : "4px",
    background : "rgba(22,163,74,0.12)",
    border     : "1px solid rgba(22,163,74,0.25)",
    borderRadius: "99px",
    padding    : "5px 12px",
    width      : "fit-content",
  },
  statusDot: {
    width       : "7px",
    height      : "7px",
    borderRadius: "50%",
    background  : "#22c55e",
    boxShadow   : "0 0 6px rgba(34,197,94,0.8)",
    flexShrink  : 0,
  },
  statusText: {
    fontSize: "0.75rem",
    color   : "#22c55e",
    fontWeight: 500,
  },

  // Divider
  divider: {
    height    : "1px",
    background: "rgba(255,255,255,0.07)",
    margin    : "40px 0 24px",
  },

  // Bottom
  bottomRow: {
    display       : "flex",
    justifyContent: "space-between",
    alignItems    : "center",
    flexWrap      : "wrap",
    gap           : "12px",
  },
  copyright: {
    fontSize: "0.82rem",
    color   : "rgba(240,244,255,0.3)",
    margin  : 0,
  },
  bottomLinks: {
    display   : "flex",
    alignItems: "center",
    gap       : "10px",
  },
  bottomLink: {
    fontSize      : "0.82rem",
    color         : "rgba(240,244,255,0.35)",
    textDecoration: "none",
    transition    : "color 0.2s",
    cursor        : "pointer",
  },
  dot: {
    color  : "rgba(240,244,255,0.2)",
    fontSize: "0.8rem",
  },
};

export default Footer;