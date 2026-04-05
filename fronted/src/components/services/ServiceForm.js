import { useState, useEffect } from "react";
// import { createServiceApi, updateServiceApi } from "../../api/serviceApi";

// Matches your backend enum exactly
const CATEGORIES = ["ELECTRICIAN", "PLUMBER", "TUTOR", "CLEANER"];

const CATEGORY_CONFIG = {
  ELECTRICIAN: { icon: "⚡", desc: "Wiring, repairs, installations"  },
  PLUMBER    : { icon: "🔧", desc: "Pipes, leaks, fittings"          },
  TUTOR      : { icon: "📚", desc: "Academic & skill coaching"       },
  CLEANER    : { icon: "🧹", desc: "Home & office cleaning"          },
};

// ─────────────────────────────────────────────
// Props:
//   service  — if passed, form is in EDIT mode
//   onSuccess(newService) — called after create/update
//   onCancel()            — called on cancel button
// ─────────────────────────────────────────────
const ServiceForm = ({ service = null, onSuccess, onCancel }) => {
  const isEditMode = !!service;

  const [formData, setFormData] = useState({
    title       : "",
    category    : "",
    description : "",
    pricePerHour: "",
  });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");
  const [touched, setTouched] = useState({});

  // Pre-fill form in edit mode
  useEffect(() => {
    if (service) {
      setFormData({
        title       : service.title        || "",
        category    : service.category     || "",
        description : service.description  || "",
        pricePerHour: service.pricePerHour || "",
      });
    }
  }, [service]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((p) => ({ ...p, [name]: value }));
    setTouched((p) => ({ ...p, [name]: true }));
  };

  const handleCategorySelect = (cat) => {
    setFormData((p) => ({ ...p, category: cat }));
    setTouched((p) => ({ ...p, category: true }));
  };

  // Simple validation
  const validate = () => {
    if (!formData.title.trim())    return "Service title is required.";
    if (!formData.category)        return "Please select a category.";
    if (!formData.pricePerHour || isNaN(formData.pricePerHour) || Number(formData.pricePerHour) <= 0)
      return "Enter a valid price per hour.";
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    setError("");

    const payload = {
      ...formData,
      pricePerHour: Number(formData.pricePerHour),
    };

     try {
    // ✅ Just pass payload up to parent — parent handles API call
    await onSuccess(payload);
  } catch (err) {
    setError(err.response?.data?.message || "Something went wrong.");
  } finally {
    setLoading(false);
  }
  };

  return (
    <div style={s.wrap}>

      {/* ── Header ── */}
      <div style={s.header}>
        <div>
          <h2 style={s.title}>
            {isEditMode ? "✏ Edit Service" : "➕ Add New Service"}
          </h2>
          <p style={s.subtitle}>
            {isEditMode
              ? "Update your service details below"
              : "Fill in the details to list your service"}
          </p>
        </div>
        {onCancel && (
          <button style={s.closeBtn} onClick={onCancel}>✕</button>
        )}
      </div>

      <div style={s.divider} />

      {/* ── Error ── */}
      {error && <div style={s.errorBox}>⚠ {error}</div>}

      <form onSubmit={handleSubmit} style={s.form}>

        {/* ── Title ── */}
        <div style={s.fieldGroup}>
          <label style={s.label}>
            Service Title <span style={s.required}>*</span>
          </label>
          <input
            style={{
              ...s.input,
              ...(touched.title && !formData.title ? s.inputError : {}),
            }}
            type="text"
            name="title"
            placeholder="e.g. Home Wiring Fix, Pipe Leak Repair"
            value={formData.title}
            onChange={handleChange}
            maxLength={80}
          />
          <p style={s.hint}>{formData.title.length}/80 characters</p>
        </div>

        {/* ── Category ── */}
        <div style={s.fieldGroup}>
          <label style={s.label}>
            Category <span style={s.required}>*</span>
          </label>
          <div style={s.categoryGrid}>
            {CATEGORIES.map((cat) => {
              const meta     = CATEGORY_CONFIG[cat];
              const selected = formData.category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategorySelect(cat)}
                  style={{
                    ...s.catCard,
                    ...(selected ? s.catCardSelected : {}),
                  }}
                >
                  <span style={s.catIcon}>{meta.icon}</span>
                  <p style={{ ...s.catName, color: selected ? "#0f4c75" : "#374151" }}>
                    {cat}
                  </p>
                  <p style={s.catDesc}>{meta.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Description ── */}
        <div style={s.fieldGroup}>
          <label style={s.label}>Description</label>
          <textarea
            style={s.textarea}
            name="description"
            placeholder="Describe your service — what's included, your experience, tools used, etc."
            value={formData.description}
            onChange={handleChange}
            rows={4}
            maxLength={500}
          />
          <p style={s.hint}>{formData.description.length}/500 characters</p>
        </div>

        {/* ── Price ── */}
        <div style={s.fieldGroup}>
          <label style={s.label}>
            Price Per Hour (₹) <span style={s.required}>*</span>
          </label>
          <div style={s.priceInputWrap}>
            <span style={s.pricePrefix}>₹</span>
            <input
              style={{
                ...s.input,
                ...s.priceInput,
                ...(touched.pricePerHour && (!formData.pricePerHour || formData.pricePerHour <= 0)
                  ? s.inputError : {}),
              }}
              type="number"
              name="pricePerHour"
              placeholder="e.g. 500"
              value={formData.pricePerHour}
              onChange={handleChange}
              min={1}
            />
            <span style={s.priceSuffix}>/hr</span>
          </div>
        </div>

        {/* ── Buttons ── */}
        <div style={s.btnRow}>
          {onCancel && (
            <button type="button" style={s.cancelBtn} onClick={onCancel}>
              Cancel
            </button>
          )}
          <button
            type="submit"
            style={loading ? { ...s.submitBtn, ...s.disabledBtn } : s.submitBtn}
            disabled={loading}
          >
            {loading ? (
              <span style={s.spinner} />
            ) : isEditMode ? (
              "Save Changes"
            ) : (
              "Create Service"
            )}
          </button>
        </div>

      </form>
    </div>
  );
};

// ── Styles ──
const s = {
  wrap: {
    background  : "#ffffff",
    borderRadius: "20px",
    border      : "1px solid #e8eef8",
    padding     : "32px",
    boxShadow   : "0 4px 24px rgba(15,76,117,0.09)",
    fontFamily  : "'DM Sans', sans-serif",
    maxWidth    : "620px",
    width       : "100%",
  },

  // Header
  header: {
    display       : "flex",
    justifyContent: "space-between",
    alignItems    : "flex-start",
  },
  title: {
    fontFamily: "'Syne', sans-serif",
    fontSize  : "1.4rem",
    fontWeight: 700,
    color     : "#0a0f1e",
    margin    : "0 0 6px",
  },
  subtitle: {
    fontSize: "0.875rem",
    color   : "#6b7280",
    margin  : 0,
  },
  closeBtn: {
    background  : "#f1f5f9",
    border      : "none",
    borderRadius: "8px",
    width       : "32px",
    height      : "32px",
    cursor      : "pointer",
    fontSize    : "0.9rem",
    color       : "#6b7280",
    display     : "flex",
    alignItems  : "center",
    justifyContent: "center",
    flexShrink  : 0,
  },

  divider: {
    height    : "1px",
    background: "#f1f5f9",
    margin    : "20px 0",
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

  // Form
  form: {
    display      : "flex",
    flexDirection: "column",
    gap          : "22px",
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
  required: {
    color: "#dc2626",
  },
  input: {
    padding     : "12px 14px",
    border      : "1.5px solid #e5e7eb",
    borderRadius: "10px",
    fontSize    : "0.95rem",
    color       : "#111827",
    background  : "#f9fafb",
    outline     : "none",
    boxSizing   : "border-box",
    width       : "100%",
    fontFamily  : "'DM Sans', sans-serif",
    transition  : "border 0.2s",
  },
  inputError: {
    borderColor: "#fca5a5",
    background : "#fff8f8",
  },
  hint: {
    fontSize: "0.75rem",
    color   : "#9ca3af",
    margin  : 0,
  },
  textarea: {
    padding     : "12px 14px",
    border      : "1.5px solid #e5e7eb",
    borderRadius: "10px",
    fontSize    : "0.9rem",
    color       : "#111827",
    background  : "#f9fafb",
    outline     : "none",
    boxSizing   : "border-box",
    width       : "100%",
    fontFamily  : "'DM Sans', sans-serif",
    resize      : "vertical",
    lineHeight  : 1.6,
  },

  // Category grid
  categoryGrid: {
    display            : "grid",
    gridTemplateColumns: "1fr 1fr",
    gap                : "12px",
  },
  catCard: {
    padding     : "14px",
    border      : "1.5px solid #e5e7eb",
    borderRadius: "12px",
    background  : "#f9fafb",
    cursor      : "pointer",
    textAlign   : "left",
    transition  : "all 0.2s",
    fontFamily  : "'DM Sans', sans-serif",
  },
  catCardSelected: {
    border    : "1.5px solid #0f4c75",
    background: "#e0f2fe",
  },
  catIcon: {
    fontSize    : "1.4rem",
    display     : "block",
    marginBottom: "6px",
  },
  catName: {
    fontSize     : "0.82rem",
    fontWeight   : 700,
    margin       : "0 0 2px",
    textTransform: "uppercase",
    letterSpacing: "0.04em",
  },
  catDesc: {
    fontSize: "0.75rem",
    color   : "#9ca3af",
    margin  : 0,
  },

  // Price input
  priceInputWrap: {
    display   : "flex",
    alignItems: "center",
    position  : "relative",
  },
  pricePrefix: {
    position    : "absolute",
    left        : "14px",
    fontSize    : "1rem",
    fontWeight  : 600,
    color       : "#6b7280",
    pointerEvents: "none",
  },
  priceInput: {
    paddingLeft : "32px",
    paddingRight: "40px",
  },
  priceSuffix: {
    position    : "absolute",
    right       : "14px",
    fontSize    : "0.85rem",
    color       : "#9ca3af",
    pointerEvents: "none",
  },

  // Buttons
  btnRow: {
    display : "flex",
    gap     : "12px",
    marginTop: "8px",
  },
  cancelBtn: {
    padding     : "12px 24px",
    background  : "transparent",
    color       : "#6b7280",
    border      : "1.5px solid #e5e7eb",
    borderRadius: "10px",
    fontSize    : "0.95rem",
    fontWeight  : 600,
    cursor      : "pointer",
    fontFamily  : "'DM Sans', sans-serif",
  },
  submitBtn: {
    flex          : 1,
    padding       : "13px",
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
    minHeight     : "46px",
    transition    : "opacity 0.2s",
  },
  disabledBtn: {
    opacity: 0.7,
    cursor : "not-allowed",
  },
  spinner: {
    width       : "18px",
    height      : "18px",
    border      : "2px solid rgba(255,255,255,0.3)",
    borderTop   : "2px solid #fff",
    borderRadius: "50%",
    animation   : "spin 0.7s linear infinite",
    display     : "inline-block",
  },
};

export default ServiceForm;