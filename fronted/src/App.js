import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider }  from "./context/AuthContext";
import { useAuth } from "./hooks/useAuth";
import ProtectedRoute             from "./components/common/ProtectedRoute";
import Navbar                     from "./components/common/Navbar";
import Footer                     from "./components/common/Footer";

// ── Auth
import LoginPage    from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";

// ── Customer
import HomePage          from "./pages/customer/HomePage";
import ServiceDetailPage from "./pages/customer/ServiceDetailPage";
import MyBookingsPage    from "./pages/customer/MyBookingsPage";

// ── Provider
import ProviderDashboard    from "./pages/provider/ProviderDashboard";
import MyServicesPage       from "./pages/provider/MyServicesPage";
import ProviderBookingsPage from "./pages/provider/ProviderBookingsPage";

// ── Admin
import AdminDashboard  from "./pages/admin/AdminDashboard";
import AllUsersPage    from "./pages/admin/AllUsersPage";
import AllServicesPage from "./pages/admin/AllServicesPage";
import AllBookingsPage from "./pages/admin/AllBookingsPage";

// ─────────────────────────────────────────────
// Unauthorized Page
// ─────────────────────────────────────────────
const UnauthorizedPage = () => {
  const { user } = useAuth();

  const homeRoute =
    user?.role === "ADMIN"    ? "/admin/dashboard"    :
    user?.role === "PROVIDER" ? "/provider/dashboard" :
    user?.role === "CUSTOMER" ? "/home"               : "/login";

  return (
    <div style={u.page}>
      <div style={u.card}>
        <span style={u.icon}>🚫</span>
        <h1 style={u.title}>Access Denied</h1>
        <p style={u.text}>
          You don't have permission to view this page.
          Please use an account with the required role.
        </p>
        <div style={u.btnRow}>
          <a href={homeRoute} style={u.btnPrimary}>
            ← Go to Dashboard
          </a>
          <a href="/login" style={u.btnOutline}>
            Switch Account
          </a>
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────
// 404 Page
// ─────────────────────────────────────────────
const NotFoundPage = () => (
  <div style={u.page}>
    <div style={u.card}>
      <span style={u.icon}>🔍</span>
      <h1 style={u.title}>Page Not Found</h1>
      <p style={u.text}>
        The page you're looking for doesn't exist or has been moved.
      </p>
      <div style={u.btnRow}>
        <a href="/login" style={u.btnPrimary}>← Go Home</a>
      </div>
    </div>
  </div>
);

// ─────────────────────────────────────────────
// Inline styles for Unauthorized + 404
// ─────────────────────────────────────────────
const u = {
  page: {
    minHeight     : "100vh",
    display       : "flex",
    alignItems    : "center",
    justifyContent: "center",
    background    : "#f8faff",
    fontFamily    : "'DM Sans', sans-serif",
    padding       : "24px",
  },
  card: {
    background  : "#fff",
    borderRadius: "20px",
    border      : "1px solid #e8eef8",
    padding     : "52px 44px",
    textAlign   : "center",
    maxWidth    : "440px",
    width       : "100%",
    boxShadow   : "0 8px 40px rgba(15,76,117,0.1)",
  },
  icon: {
    fontSize    : "3.5rem",
    display     : "block",
    marginBottom: "18px",
  },
  title: {
    fontFamily: "'Syne', sans-serif",
    fontSize  : "1.7rem",
    fontWeight: 800,
    color     : "#0a0f1e",
    margin    : "0 0 12px",
  },
  text: {
    fontSize  : "0.9rem",
    color     : "#6b7280",
    lineHeight: 1.75,
    margin    : "0 0 28px",
    maxWidth  : "320px",
    marginLeft: "auto",
    marginRight: "auto",
  },
  btnRow: {
    display        : "flex",
    gap            : "10px",
    justifyContent : "center",
    flexWrap       : "wrap",
  },
  btnPrimary: {
    display       : "inline-block",
    padding       : "12px 28px",
    background    : "linear-gradient(135deg, #0f4c75, #1a6ea8)",
    color         : "#fff",
    borderRadius  : "10px",
    fontSize      : "0.9rem",
    fontWeight    : 600,
    textDecoration: "none",
    fontFamily    : "'DM Sans', sans-serif",
  },
  btnOutline: {
    display       : "inline-block",
    padding       : "12px 28px",
    background    : "transparent",
    color         : "#0f4c75",
    border        : "1.5px solid #0f4c75",
    borderRadius  : "10px",
    fontSize      : "0.9rem",
    fontWeight    : 600,
    textDecoration: "none",
    fontFamily    : "'DM Sans', sans-serif",
  },
};

// ─────────────────────────────────────────────
// Layout — wraps all protected pages
// Navbar hidden on /login and /register
// by Navbar.jsx itself (uses useLocation)
// ─────────────────────────────────────────────
const Layout = ({ children }) => (
  <>
    <Navbar />
    <main style={{ minHeight: "calc(100vh - 64px)" }}>
      {children}
    </main>
    <Footer />
  </>
);

// ─────────────────────────────────────────────
// Root App
// ─────────────────────────────────────────────
const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <Routes>

        {/* ══════════════════════════════════════
            PUBLIC — no auth required
        ══════════════════════════════════════ */}
        <Route path="/login"    element={<LoginPage />}    />
        <Route path="/register" element={<RegisterPage />} />

        {/* ══════════════════════════════════════
            UNAUTHORIZED
        ══════════════════════════════════════ */}
        <Route
          path="/unauthorized"
          element={
            <Layout>
              <UnauthorizedPage />
            </Layout>
          }
        />

        {/* ══════════════════════════════════════
            CUSTOMER
        ══════════════════════════════════════ */}
        <Route
          path="/home"
          element={
            <ProtectedRoute allowedRoles={["CUSTOMER"]}>
              <Layout>
                <HomePage />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/service/:id"
          element={
            <ProtectedRoute allowedRoles={["CUSTOMER"]}>
              <Layout>
                <ServiceDetailPage />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-bookings"
          element={
            <ProtectedRoute allowedRoles={["CUSTOMER"]}>
              <Layout>
                <MyBookingsPage />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* ══════════════════════════════════════
            PROVIDER
        ══════════════════════════════════════ */}
        <Route
          path="/provider/dashboard"
          element={
            <ProtectedRoute allowedRoles={["PROVIDER"]}>
              <Layout>
                <ProviderDashboard />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/provider/services"
          element={
            <ProtectedRoute allowedRoles={["PROVIDER"]}>
              <Layout>
                <MyServicesPage />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/provider/bookings"
          element={
            <ProtectedRoute allowedRoles={["PROVIDER"]}>
              <Layout>
                <ProviderBookingsPage />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* ══════════════════════════════════════
            ADMIN
        ══════════════════════════════════════ */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <Layout>
                <AdminDashboard />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <Layout>
                <AllUsersPage />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/services"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <Layout>
                <AllServicesPage />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/bookings"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <Layout>
                <AllBookingsPage />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* ══════════════════════════════════════
            ROOT + CATCH-ALL
        ══════════════════════════════════════ */}

        {/* Root → always redirect to login */}
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* 404 */}
        <Route
          path="*"
          element={
            <Layout>
              <NotFoundPage />
            </Layout>
          }
        />

      </Routes>
    </AuthProvider>
  </BrowserRouter>
);

export default App;