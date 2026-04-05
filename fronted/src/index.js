import React    from "react";
import ReactDOM from "react-dom/client";
import App      from "./App";

// ── Global styles injected once ──
const globalStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500;600&display=swap');

  *, *::before, *::after {
    box-sizing: border-box;
    margin    : 0;
    padding   : 0;
  }

  html {
    scroll-behavior: smooth;
  }

  body {
    font-family             : 'DM Sans', sans-serif;
    background              : #f8faff;
    color                   : #111827;
    -webkit-font-smoothing  : antialiased;
    -moz-osx-font-smoothing : grayscale;
  }

  /* ── Scrollbar ── */
  ::-webkit-scrollbar       { width: 6px; height: 6px; }
  ::-webkit-scrollbar-track { background: #f1f5f9; }
  ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 99px; }
  ::-webkit-scrollbar-thumb:hover { background: #94a3b8; }

  /* ── Keyframes ── */

  /* Spinner — Loader.jsx, ServiceDetailPage */
  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  /* Shimmer — Loader.jsx skeleton cards */
  @keyframes shimmer {
    0%   { background-position: -400px 0; }
    100% { background-position:  400px 0; }
  }

  /* Pulse — ProviderBookingsPage urgent dot */
  @keyframes pulse {
    0%, 100% { opacity: 1;   transform: scale(1);    }
    50%       { opacity: 0.5; transform: scale(1.15); }
  }

  /* FadeUp — ServiceForm, inline form slide-in */
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(12px); }
    to   { opacity: 1; transform: translateY(0);    }
  }

  /* ── Focus rings ── */
  button:focus-visible,
  input:focus-visible,
  select:focus-visible,
  textarea:focus-visible {
    outline       : 2px solid #0f4c75;
    outline-offset: 2px;
  }

  /* ── Remove number input arrows ── */
  input[type='number']::-webkit-inner-spin-button,
  input[type='number']::-webkit-outer-spin-button {
    -webkit-appearance: none;
    margin            : 0;
  }

  /* ── Date picker ── */
  input[type='date']::-webkit-calendar-picker-indicator {
    cursor : pointer;
    opacity: 0.6;
  }

  /* ── Links ── */
  a {
    color          : inherit;
    text-decoration: none;
  }
`;

// Inject into <head> once
const styleEl       = document.createElement("style");
styleEl.textContent = globalStyles;
document.head.appendChild(styleEl);

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);