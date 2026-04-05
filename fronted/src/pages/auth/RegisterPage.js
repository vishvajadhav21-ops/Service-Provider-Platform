import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { registerApi } from "../../api/authApi";

const ROLES      = ["CUSTOMER", "PROVIDER"];
const CATEGORIES = ["ELECTRICIAN", "PLUMBER", "TUTOR", "CLEANER"];

const RegisterPage = () => {
  const { login }  = useAuth();
  const navigate   = useNavigate();

  const [formData, setFormData] = useState({
    name    : "",
    email   : "",
    password: "",
    phone   : "",
    place   : "",
    role    : "CUSTOMER",
  });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");
  const [step,    setStep]    = useState(1); // 2-step form

  const handleChange = (e) =>
    setFormData((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleNext = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password) {
      setError("Please fill all fields in step 1.");
      return;
    }
    setError("");
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
     const { data } = await registerApi(formData);  // fixed

      login(data.token, data.user);

      if (data.user.role === "PROVIDER") return navigate("/provider/dashboard");
      navigate("/home");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed.");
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
            Join as a customer to book services, or as a provider to grow your
            business — all in one platform.
          </p>
        </div>

        {/* Role cards */}
        <div style={s.roleCards}>
          <div style={s.roleCard}>
            <span style={{ fontSize: "1.5rem" }}>🏠</span>
            <div>
              <p style={s.roleCardTitle}>Customer</p>
              <p style={s.roleCardDesc}>Book trusted local services</p>
            </div>
          </div>
          <div style={s.roleCard}>
            <span style={{ fontSize: "1.5rem" }}>🔧</span>
            <div>
              <p style={s.roleCardTitle}>Provider</p>
              <p style={s.roleCardDesc}>List & manage your services</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div style={s.rightPanel}>
        <div style={s.formCard}>
          {/* Step indicator */}
          <div style={s.stepRow}>
            <div style={{ ...s.stepDot, ...(step >= 1 ? s.stepActive : {}) }}>1</div>
            <div style={s.stepLine} />
            <div style={{ ...s.stepDot, ...(step >= 2 ? s.stepActive : {}) }}>2</div>
          </div>

          <div style={s.formHeader}>
            <h2 style={s.formTitle}>
              {step === 1 ? "Create account" : "Complete profile"}
            </h2>
            <p style={s.formSubtitle}>
              {step === 1
                ? "Step 1 of 2 — Basic info"
                : "Step 2 of 2 — Location & role"}
            </p>
          </div>

          {error && <div style={s.errorBox}>{error}</div>}

          {/* ── STEP 1 ── */}
          {step === 1 && (
            <form onSubmit={handleNext} style={s.form}>
              <div style={s.fieldGroup}>
                <label style={s.label}>Full Name</label>
                <div style={s.inputWrap}>
                  <span style={s.inputIcon}>👤</span>
                  <input
                    style={s.input}
                    type="text"
                    name="name"
                    placeholder="John Doe"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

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
                    placeholder="Min 6 characters"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    minLength={6}
                  />
                </div>
              </div>

              <button style={s.btn} type="submit">
                Continue →
              </button>
            </form>
          )}

          {/* ── STEP 2 ── */}
          {step === 2 && (
            <form onSubmit={handleSubmit} style={s.form}>
              <div style={s.fieldGroup}>
                <label style={s.label}>Phone Number</label>
                <div style={s.inputWrap}>
                  <span style={s.inputIcon}>📱</span>
                  <input
                    style={s.input}
                    type="tel"
                    name="phone"
                    placeholder="+91 98765 43210"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div style={s.fieldGroup}>
                <label style={s.label}>City / Place</label>
                <div style={s.inputWrap}>
                  <span style={s.inputIcon}>📍</span>
                  <input
                    style={s.input}
                    type="text"
                    name="place"
                    placeholder="e.g. Pune"
                    value={formData.place}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div style={s.fieldGroup}>
                <label style={s.label}>I am a</label>
                <div style={s.roleToggleRow}>
                  {ROLES.map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setFormData((p) => ({ ...p, role: r }))}
                      style={{
                        ...s.roleToggle,
                        ...(formData.role === r ? s.roleToggleActive : {}),
                      }}
                    >
                      {r === "CUSTOMER" ? "🏠 Customer" : "🔧 Provider"}
                    </button>
                  ))}
                </div>
              </div>

              <div style={s.btnRow}>
                <button
                  type="button"
                  style={s.btnOutline}
                  onClick={() => setStep(1)}
                >
                  ← Back
                </button>
                <button
                  style={loading ? { ...s.btn, ...s.btnDisabled, flex: 1 } : { ...s.btn, flex: 1 }}
                  disabled={loading}
                >
                  {loading ? <span style={s.spinner} /> : "Create Account"}
                </button>
              </div>
            </form>
          )}

          <p style={s.switchText}>
            Already have an account?{" "}
            <Link to="/login" style={s.link}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

// ── Styles ──
const s = {
  page: {
    display   : "flex",
    minHeight : "100vh",
    fontFamily: "'DM Sans', sans-serif",
    background: "#f8faff",
  },

  // Left
  leftPanel: {
    flex          : 1,
    background    : "linear-gradient(135deg, #0a0f1e 0%, #0f4c75 60%, #1a6ea8 100%)",
    display       : "flex",
    flexDirection : "column",
    justifyContent: "center",
    padding       : "60px",
    gap           : "40px",
  },
  brandWrap: { zIndex: 1 },
  brandIcon: {
    fontSize   : "3.5rem",
    filter     : "drop-shadow(0 0 24px rgba(244,162,97,0.9))",
    display    : "block",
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
    fontSize : "1.05rem",
    color    : "rgba(240,244,255,0.65)",
    lineHeight: 1.7,
    maxWidth : "360px",
    margin   : 0,
  },
  roleCards: {
    display      : "flex",
    flexDirection: "column",
    gap          : "12px",
  },
  roleCard: {
    display        : "flex",
    alignItems     : "center",
    gap            : "14px",
    background     : "rgba(255,255,255,0.08)",
    border         : "1px solid rgba(255,255,255,0.12)",
    borderRadius   : "12px",
    padding        : "14px 18px",
    backdropFilter : "blur(10px)",
  },
  roleCardTitle: {
    color     : "#f0f4ff",
    fontWeight: 600,
    margin    : "0 0 2px",
    fontSize  : "0.95rem",
  },
  roleCardDesc: {
    color   : "rgba(240,244,255,0.55)",
    fontSize: "0.82rem",
    margin  : 0,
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
    background  : "#ffffff",
    borderRadius: "20px",
    padding     : "44px 40px",
    width       : "100%",
    maxWidth    : "440px",
    boxShadow   : "0 8px 40px rgba(15,76,117,0.10)",
    border      : "1px solid #e8eef8",
  },

  // Step indicator
  stepRow: {
    display     : "flex",
    alignItems  : "center",
    marginBottom: "28px",
  },
  stepDot: {
    width          : "32px",
    height         : "32px",
    borderRadius   : "50%",
    background     : "#e5e7eb",
    color          : "#9ca3af",
    display        : "flex",
    alignItems     : "center",
    justifyContent : "center",
    fontSize       : "0.85rem",
    fontWeight     : 700,
    transition     : "all 0.3s",
  },
  stepActive: {
    background: "linear-gradient(135deg, #0f4c75, #1a6ea8)",
    color     : "#fff",
  },
  stepLine: {
    flex      : 1,
    height    : "2px",
    background: "#e5e7eb",
    margin    : "0 10px",
  },

  formHeader : { marginBottom: "24px" },
  formTitle  : {
    fontFamily: "'Syne', sans-serif",
    fontSize  : "1.8rem",
    fontWeight: 700,
    color     : "#0a0f1e",
    margin    : "0 0 6px",
  },
  formSubtitle: {
    fontSize: "0.9rem",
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
    gap          : "18px",
  },
  fieldGroup: {
    display      : "flex",
    flexDirection: "column",
    gap          : "8px",
  },
  label: {
    fontSize     : "0.85rem",
    fontWeight   : 600,
    color        : "#374151",
    letterSpacing: "0.02em",
  },
  inputWrap: {
    position  : "relative",
    display   : "flex",
    alignItems: "center",
  },
  inputIcon: {
    position     : "absolute",
    left         : "14px",
    fontSize     : "0.95rem",
    pointerEvents: "none",
  },
  input: {
    width       : "100%",
    padding     : "13px 14px 13px 40px",
    border      : "1.5px solid #e5e7eb",
    borderRadius: "10px",
    fontSize    : "0.95rem",
    color       : "#111827",
    background  : "#f9fafb",
    outline     : "none",
    boxSizing   : "border-box",
    fontFamily  : "'DM Sans', sans-serif",
  },

  roleToggleRow: {
    display: "flex",
    gap    : "12px",
  },
  roleToggle: {
    flex        : 1,
    padding     : "12px",
    border      : "1.5px solid #e5e7eb",
    borderRadius: "10px",
    background  : "#f9fafb",
    color       : "#374151",
    fontWeight  : 600,
    fontSize    : "0.9rem",
    cursor      : "pointer",
    transition  : "all 0.2s",
    fontFamily  : "'DM Sans', sans-serif",
  },
  roleToggleActive: {
    background : "linear-gradient(135deg, #0f4c75, #1a6ea8)",
    color      : "#fff",
    border     : "1.5px solid #0f4c75",
  },

  btnRow: {
    display: "flex",
    gap    : "12px",
    marginTop: "8px",
  },
  btn: {
    padding       : "14px",
    background    : "linear-gradient(135deg, #0f4c75, #1a6ea8)",
    color         : "#fff",
    border        : "none",
    borderRadius  : "10px",
    fontSize      : "1rem",
    fontWeight    : 600,
    cursor        : "pointer",
    fontFamily    : "'DM Sans', sans-serif",
    display       : "flex",
    alignItems    : "center",
    justifyContent: "center",
    minHeight     : "48px",
  },
  btnOutline: {
    padding     : "14px 20px",
    background  : "transparent",
    color       : "#0f4c75",
    border      : "1.5px solid #0f4c75",
    borderRadius: "10px",
    fontSize    : "0.95rem",
    fontWeight  : 600,
    cursor      : "pointer",
    fontFamily  : "'DM Sans', sans-serif",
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

export default RegisterPage;