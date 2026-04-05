import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { loginApi } from "../../api/authApi";

const LoginPage = () => {
  const { login } = useAuth();
  const navigate  = useNavigate();

  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState("");

  const handleChange = (e) =>
    setFormData((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
     const { data } = await loginApi(formData);   // fixed
      login(data.token, data.user);

      // Redirect based on role
      if (data.user.role === "ADMIN")    return navigate("/admin/dashboard");
      if (data.user.role === "PROVIDER") return navigate("/provider/dashboard");
      navigate("/home");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.page}>
      {/* Left Panel */}
      <div style={s.leftPanel}>
        <div style={s.brandWrap}>
          <span style={s.brandIcon}>⚡</span>
          <h1 style={s.brandName}>ServeHub</h1>
          <p style={s.brandTagline}>
            Connect with trusted service providers — electricians, plumbers,
            tutors & more, right in your city.
          </p>
        </div>
        <div style={s.floatingCard}>
          <p style={s.floatLabel}>⭐ Trusted by 10,000+ customers</p>
        </div>
      </div>

      {/* Right Panel — Form */}
      <div style={s.rightPanel}>
        <div style={s.formCard}>
          <div style={s.formHeader}>
            <h2 style={s.formTitle}>Welcome back</h2>
            <p style={s.formSubtitle}>Sign in to your account</p>
          </div>

          {error && <div style={s.errorBox}>{error}</div>}

          <form onSubmit={handleSubmit} style={s.form}>
            <div style={s.fieldGroup}>
              <label style={s.label}>Email address</label>
              <div style={s.inputWrap}>
                <span style={s.inputIcon}>✉</span>
                <input
                  style={s.input}
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div style={s.fieldGroup}>
              <label style={s.label}>Password</label>
              <div style={s.inputWrap}>
                <span style={s.inputIcon}>🔒</span>
                <input
                  style={s.input}
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <button style={loading ? { ...s.btn, ...s.btnDisabled } : s.btn} disabled={loading}>
              {loading ? <span style={s.spinner} /> : "Sign In"}
            </button>
          </form>

          <p style={s.switchText}>
            Don't have an account?{" "}
            <Link to="/register" style={s.link}>Create one</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

// ── Styles ──
const s = {
  page: {
    display       : "flex",
    minHeight     : "100vh",
    fontFamily    : "'DM Sans', sans-serif",
    background    : "#f8faff",
  },

  // Left
  leftPanel: {
    flex          : 1,
    background    : "linear-gradient(135deg, #0a0f1e 0%, #0f4c75 60%, #1a6ea8 100%)",
    display       : "flex",
    flexDirection : "column",
    justifyContent: "center",
    alignItems    : "flex-start",
    padding       : "60px",
    position      : "relative",
    overflow      : "hidden",
  },
  brandWrap: {
    zIndex: 1,
  },
  brandIcon: {
    fontSize  : "3.5rem",
    filter    : "drop-shadow(0 0 24px rgba(244,162,97,0.9))",
    display   : "block",
    marginBottom: "16px",
  },
  brandName: {
    fontFamily   : "'Syne', sans-serif",
    fontSize     : "3rem",
    fontWeight   : 800,
    color        : "#f0f4ff",
    margin       : "0 0 20px",
    letterSpacing: "0.02em",
  },
  brandTagline: {
    fontSize  : "1.05rem",
    color     : "rgba(240,244,255,0.65)",
    lineHeight: 1.7,
    maxWidth  : "360px",
    margin    : 0,
  },
  floatingCard: {
    marginTop   : "48px",
    background  : "rgba(255,255,255,0.08)",
    border      : "1px solid rgba(255,255,255,0.15)",
    borderRadius: "12px",
    padding     : "14px 20px",
    backdropFilter: "blur(10px)",
    zIndex      : 1,
  },
  floatLabel: {
    color    : "#f0f4ff",
    fontSize : "0.9rem",
    margin   : 0,
    fontWeight: 500,
  },

  // Right
  rightPanel: {
    flex          : 1,
    display       : "flex",
    alignItems    : "center",
    justifyContent: "center",
    padding       : "40px 24px",
  },
  formCard: {
    background   : "#ffffff",
    borderRadius : "20px",
    padding      : "44px 40px",
    width        : "100%",
    maxWidth     : "420px",
    boxShadow    : "0 8px 40px rgba(15,76,117,0.10)",
    border       : "1px solid #e8eef8",
  },
  formHeader: {
    marginBottom: "32px",
  },
  formTitle: {
    fontFamily  : "'Syne', sans-serif",
    fontSize    : "1.8rem",
    fontWeight  : 700,
    color       : "#0a0f1e",
    margin      : "0 0 6px",
  },
  formSubtitle: {
    fontSize: "0.95rem",
    color   : "#6b7280",
    margin  : 0,
  },

  errorBox: {
    background  : "#fff1f2",
    border      : "1px solid #fecdd3",
    color       : "#be123c",
    borderRadius: "10px",
    padding     : "12px 16px",
    fontSize    : "0.875rem",
    marginBottom: "20px",
  },

  form: {
    display      : "flex",
    flexDirection: "column",
    gap          : "20px",
  },
  fieldGroup: {
    display      : "flex",
    flexDirection: "column",
    gap          : "8px",
  },
  label: {
    fontSize  : "0.85rem",
    fontWeight: 600,
    color     : "#374151",
    letterSpacing: "0.02em",
  },
  inputWrap: {
    position: "relative",
    display : "flex",
    alignItems: "center",
  },
  inputIcon: {
    position : "absolute",
    left     : "14px",
    fontSize : "0.95rem",
    pointerEvents: "none",
  },
  input: {
    width        : "100%",
    padding      : "13px 14px 13px 40px",
    border       : "1.5px solid #e5e7eb",
    borderRadius : "10px",
    fontSize     : "0.95rem",
    color        : "#111827",
    background   : "#f9fafb",
    outline      : "none",
    transition   : "border 0.2s",
    boxSizing    : "border-box",
    fontFamily   : "'DM Sans', sans-serif",
  },

  btn: {
    marginTop   : "8px",
    padding     : "14px",
    background  : "linear-gradient(135deg, #0f4c75, #1a6ea8)",
    color       : "#fff",
    border      : "none",
    borderRadius: "10px",
    fontSize    : "1rem",
    fontWeight  : 600,
    cursor      : "pointer",
    transition  : "opacity 0.2s",
    fontFamily  : "'DM Sans', sans-serif",
    display     : "flex",
    alignItems  : "center",
    justifyContent: "center",
    minHeight   : "48px",
  },
  btnDisabled: {
    opacity: 0.7,
    cursor : "not-allowed",
  },
  spinner: {
    width       : "20px",
    height      : "20px",
    border      : "2px solid rgba(255,255,255,0.3)",
    borderTop   : "2px solid #fff",
    borderRadius: "50%",
    animation   : "spin 0.7s linear infinite",
    display     : "inline-block",
  },

  switchText: {
    textAlign: "center",
    marginTop: "24px",
    fontSize : "0.9rem",
    color    : "#6b7280",
  },
  link: {
    color         : "#0f4c75",
    fontWeight    : 600,
    textDecoration: "none",
  },
};

export default LoginPage;