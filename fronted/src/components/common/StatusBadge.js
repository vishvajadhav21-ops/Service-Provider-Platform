const StatusBadge = ({ status, type = "booking", size = "sm", showIcon = true, showDot = false }) => {

  // ── Booking status config ──
  const bookingConfig = {
    PENDING  : { label: "Pending",   icon: "🕐", color: "#d97706", bg: "#fffbeb", border: "#fde68a" },
    CONFIRMED: { label: "Confirmed", icon: "✅", color: "#0284c7", bg: "#e0f2fe", border: "#bae6fd" },
    COMPLETED: { label: "Completed", icon: "🏁", color: "#16a34a", bg: "#f0fdf4", border: "#bbf7d0" },
    CANCELLED: { label: "Cancelled", icon: "✕",  color: "#dc2626", bg: "#fff1f2", border: "#fecdd3" },
  };

  // ── Role config ──
  const roleConfig = {
    CUSTOMER: { label: "Customer", icon: "🏠", color: "#0284c7", bg: "#e0f2fe", border: "#bae6fd" },
    PROVIDER: { label: "Provider", icon: "🔧", color: "#7c3aed", bg: "#f5f3ff", border: "#ddd6fe" },
    ADMIN   : { label: "Admin",    icon: "🛡",  color: "#b45309", bg: "#fffbeb", border: "#fde68a" },
  };

  // ── Active/Inactive config ──
  const activeConfig = {
    true : { label: "Active",   icon: "●", color: "#16a34a", bg: "#f0fdf4", border: "#bbf7d0" },
    false: { label: "Inactive", icon: "●", color: "#9ca3af", bg: "#f9fafb", border: "#e5e7eb" },
  };

  // ── Pick correct config ──
  let config;
  if (type === "role") {
    config = roleConfig[status] || {
      label: status, icon: "👤", color: "#6b7280", bg: "#f9fafb", border: "#e5e7eb",
    };
  } else if (type === "active") {
    config = activeConfig[String(status)] || {
      label: "Unknown", icon: "●", color: "#6b7280", bg: "#f9fafb", border: "#e5e7eb",
    };
  } else {
    // default → booking
    config = bookingConfig[status] || {
      label: status, icon: "•", color: "#6b7280", bg: "#f9fafb", border: "#e5e7eb",
    };
  }

  // ── Size variants ──
  const sizeStyles = {
    sm: { fontSize: "0.7rem",  padding: "3px 8px",   gap: "4px",  dotSize: "6px"  },
    md: { fontSize: "0.8rem",  padding: "5px 10px",  gap: "5px",  dotSize: "7px"  },
    lg: { fontSize: "0.9rem",  padding: "7px 14px",  gap: "6px",  dotSize: "8px"  },
  };

  const sz = sizeStyles[size] || sizeStyles.sm;

  const badgeStyle = {
    display        : "inline-flex",
    alignItems     : "center",
    gap            : sz.gap,
    padding        : sz.padding,
    borderRadius   : "99px",
    fontSize       : sz.fontSize,
    fontWeight     : 600,
    color          : config.color,
    background     : config.bg,
    border         : `1px solid ${config.border}`,
    fontFamily     : "'DM Sans', sans-serif",
    whiteSpace     : "nowrap",
    letterSpacing  : "0.02em",
    lineHeight     : 1,
  };

  const dotStyle = {
    width       : sz.dotSize,
    height      : sz.dotSize,
    borderRadius: "50%",
    background  : config.color,
    flexShrink  : 0,
    display     : "inline-block",
  };

  return (
    <span style={badgeStyle}>
      {showDot && <span style={dotStyle} />}
      {showIcon && !showDot && (
        <span style={{ fontSize: size === "lg" ? "0.85rem" : "0.75rem" }}>
          {config.icon}
        </span>
      )}
      {config.label}
    </span>
  );
};

export default StatusBadge;