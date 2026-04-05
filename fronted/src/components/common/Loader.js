// ─────────────────────────────────────────────
// Loader.jsx — Reusable loading component
// Usage variants:
//   <Loader />                   full page loader
//   <Loader variant="inline" />  small inline spinner
//   <Loader variant="card" />    card skeleton loader
//   <Loader variant="list" />    list skeleton loader
// ─────────────────────────────────────────────

const Loader = ({ variant = "page", text = "Loading..." }) => {

  // ── Full page loader ──
  if (variant === "page") {
    return (
      <div style={s.page}>
        <div style={s.pageInner}>
          <div style={s.rippleWrap}>
            <div style={s.ripple1} />
            <div style={s.ripple2} />
            <div style={s.ripple3} />
            <span style={s.rippleIcon}>⚡</span>
          </div>
          <p style={s.pageText}>{text}</p>
        </div>
      </div>
    );
  }

  // ── Inline spinner ──
  if (variant === "inline") {
    return (
      <div style={s.inlineWrap}>
        <div style={s.inlineSpinner} />
        {text && <span style={s.inlineText}>{text}</span>}
      </div>
    );
  }

  // ── Card skeleton (for ServiceCard / BookingCard grids) ──
  if (variant === "card") {
    return (
      <div style={s.skeletonCard}>
        <div style={{ ...s.bone, height: "4px", borderRadius: 0, marginBottom: "20px" }} />
        <div style={s.skeletonBody}>
          <div style={s.skeletonTopRow}>
            <div style={{ ...s.bone, width: "90px", height: "22px", borderRadius: "99px" }} />
            <div style={{ ...s.bone, width: "60px", height: "18px", borderRadius: "99px" }} />
          </div>
          <div style={{ ...s.bone, width: "70%",  height: "22px", marginTop: "12px" }} />
          <div style={{ ...s.bone, width: "90%",  height: "14px", marginTop: "8px"  }} />
          <div style={{ ...s.bone, width: "60%",  height: "14px", marginTop: "6px"  }} />
          <div style={{ ...s.bone, height: "1px", background: "#f1f5f9", margin: "16px 0" }} />
          <div style={s.skeletonMetaRow}>
            <div style={{ ...s.bone, width: "80px", height: "32px", borderRadius: "8px" }} />
            <div style={{ ...s.bone, width: "100px", height: "32px", borderRadius: "8px" }} />
          </div>
        </div>
      </div>
    );
  }

  // ── List skeleton (for booking list rows) ──
  if (variant === "list") {
    return (
      <div style={s.skeletonList}>
        {[1, 2, 3].map((i) => (
          <div key={i} style={s.skeletonListRow}>
            <div style={{ ...s.bone, width: "44px", height: "44px", borderRadius: "12px", flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <div style={{ ...s.bone, width: "50%", height: "16px", marginBottom: "8px" }} />
              <div style={{ ...s.bone, width: "30%", height: "13px" }} />
            </div>
            <div style={{ ...s.bone, width: "70px", height: "28px", borderRadius: "99px" }} />
          </div>
        ))}
      </div>
    );
  }

  return null;
};

// ── Skeleton pulse animation injected once ──
const styleTag = document.createElement("style");
styleTag.innerHTML = `
  @keyframes shimmer {
    0%   { background-position: -600px 0; }
    100% { background-position:  600px 0; }
  }
  @keyframes ripplePulse {
    0%   { transform: scale(0.8); opacity: 1;   }
    100% { transform: scale(2.2); opacity: 0;   }
  }
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(8px); }
    to   { opacity: 1; transform: translateY(0);   }
  }
`;
if (!document.head.querySelector("#loader-styles")) {
  styleTag.id = "loader-styles";
  document.head.appendChild(styleTag);
}

const shimmerBg = `
  linear-gradient(
    90deg,
    #f1f5f9 25%,
    #e8eef8 50%,
    #f1f5f9 75%
  )
`;

const s = {
  // ── Page loader ──
  page: {
    position      : "fixed",
    inset         : 0,
    background    : "rgba(248,250,255,0.92)",
    backdropFilter: "blur(6px)",
    display       : "flex",
    alignItems    : "center",
    justifyContent: "center",
    zIndex        : 9000,
    fontFamily    : "'DM Sans', sans-serif",
  },
  pageInner: {
    display       : "flex",
    flexDirection : "column",
    alignItems    : "center",
    gap           : "24px",
    animation     : "fadeUp 0.3s ease both",
  },
  rippleWrap: {
    position: "relative",
    width   : "72px",
    height  : "72px",
    display : "flex",
    alignItems    : "center",
    justifyContent: "center",
  },
  ripple1: {
    position    : "absolute",
    inset       : 0,
    borderRadius: "50%",
    border      : "2px solid #0f4c75",
    opacity     : 0,
    animation   : "ripplePulse 1.8s ease-out infinite",
  },
  ripple2: {
    position    : "absolute",
    inset       : 0,
    borderRadius: "50%",
    border      : "2px solid #0f4c75",
    opacity     : 0,
    animation   : "ripplePulse 1.8s ease-out 0.5s infinite",
  },
  ripple3: {
    position    : "absolute",
    inset       : 0,
    borderRadius: "50%",
    border      : "2px solid #0f4c75",
    opacity     : 0,
    animation   : "ripplePulse 1.8s ease-out 1s infinite",
  },
  rippleIcon: {
    fontSize  : "1.8rem",
    filter    : "drop-shadow(0 0 8px rgba(244,162,97,0.8))",
    position  : "relative",
    zIndex    : 1,
  },
  pageText: {
    fontFamily: "'Syne', sans-serif",
    fontSize  : "0.95rem",
    fontWeight: 600,
    color     : "#6b7280",
    margin    : 0,
    letterSpacing: "0.04em",
  },

  // ── Inline spinner ──
  inlineWrap: {
    display   : "flex",
    alignItems: "center",
    gap       : "10px",
    padding   : "12px 0",
    fontFamily: "'DM Sans', sans-serif",
  },
  inlineSpinner: {
    width       : "20px",
    height      : "20px",
    border      : "2.5px solid #e5e7eb",
    borderTop   : "2.5px solid #0f4c75",
    borderRadius: "50%",
    animation   : "spin 0.7s linear infinite",
    flexShrink  : 0,
  },
  inlineText: {
    fontSize: "0.875rem",
    color   : "#6b7280",
    fontWeight: 500,
  },

  // ── Skeleton shared bone ──
  bone: {
    background        : shimmerBg,
    backgroundSize    : "600px 100%",
    animation         : "shimmer 1.4s infinite linear",
    borderRadius      : "6px",
  },

  // ── Card skeleton ──
  skeletonCard: {
    background  : "#ffffff",
    borderRadius: "16px",
    border      : "1px solid #e8eef8",
    overflow    : "hidden",
    boxShadow   : "0 2px 16px rgba(15,76,117,0.07)",
  },
  skeletonBody: {
    padding: "0 22px 22px",
  },
  skeletonTopRow: {
    display       : "flex",
    justifyContent: "space-between",
    alignItems    : "center",
  },
  skeletonMetaRow: {
    display: "flex",
    gap    : "10px",
  },

  // ── List skeleton ──
  skeletonList: {
    display      : "flex",
    flexDirection: "column",
    gap          : "12px",
    fontFamily   : "'DM Sans', sans-serif",
  },
  skeletonListRow: {
    display    : "flex",
    alignItems : "center",
    gap        : "14px",
    background : "#ffffff",
    border     : "1px solid #e8eef8",
    borderRadius: "12px",
    padding    : "16px",
  },
};

export default Loader;