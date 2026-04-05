// ═══════════════════════════════════════════════════════
// constants.js
// Single source of truth — mirrors your backend enums
// exactly so frontend and backend never go out of sync
// ═══════════════════════════════════════════════════════

// ─────────────────────────────────────────────
// USER ROLES
// Matches: userSchema → role → enum
// ─────────────────────────────────────────────
export const ROLES = {
  CUSTOMER: "CUSTOMER",
  PROVIDER: "PROVIDER",
  ADMIN   : "ADMIN",
};

export const ROLE_LABELS = {
  CUSTOMER: "Customer",
  PROVIDER: "Provider",
  ADMIN   : "Admin",
};

export const ROLE_CONFIG = {
  CUSTOMER: {
    label : "Customer",
    icon  : "🏠",
    color : "#0284c7",
    bg    : "#e0f2fe",
    border: "#bae6fd",
    gradient: "linear-gradient(135deg, #0284c7, #38bdf8)",
  },
  PROVIDER: {
    label : "Provider",
    icon  : "🔧",
    color : "#7c3aed",
    bg    : "#f5f3ff",
    border: "#ddd6fe",
    gradient: "linear-gradient(135deg, #7c3aed, #a78bfa)",
  },
  ADMIN: {
    label : "Admin",
    icon  : "🛡",
    color : "#b45309",
    bg    : "#fffbeb",
    border: "#fde68a",
    gradient: "linear-gradient(135deg, #b45309, #fbbf24)",
  },
};

// ─────────────────────────────────────────────
// SERVICE CATEGORIES
// Matches: serviceSchema → category → enum
// ─────────────────────────────────────────────
export const CATEGORIES = {
  ELECTRICIAN: "ELECTRICIAN",
  PLUMBER    : "PLUMBER",
  TUTOR      : "TUTOR",
  CLEANER    : "CLEANER",
};

export const CATEGORY_LABELS = {
  ELECTRICIAN: "Electrician",
  PLUMBER    : "Plumber",
  TUTOR      : "Tutor",
  CLEANER    : "Cleaner",
};

export const CATEGORY_CONFIG = {
  ELECTRICIAN: {
    label      : "Electrician",
    icon       : "⚡",
    color      : "#f59e0b",
    bg         : "#fffbeb",
    border     : "#fde68a",
    description: "Wiring, repairs & installations",
  },
  PLUMBER: {
    label      : "Plumber",
    icon       : "🔧",
    color      : "#0284c7",
    bg         : "#e0f2fe",
    border     : "#bae6fd",
    description: "Pipes, leaks & fittings",
  },
  TUTOR: {
    label      : "Tutor",
    icon       : "📚",
    color      : "#7c3aed",
    bg         : "#f5f3ff",
    border     : "#ddd6fe",
    description: "Academic & skill coaching",
  },
  CLEANER: {
    label      : "Cleaner",
    icon       : "🧹",
    color      : "#16a34a",
    bg         : "#f0fdf4",
    border     : "#bbf7d0",
    description: "Home & office cleaning",
  },
};

// All categories as array — useful for filter loops
export const CATEGORY_LIST = Object.keys(CATEGORIES);

// ─────────────────────────────────────────────
// BOOKING STATUS
// Matches: bookingSchema → status → enum
// ─────────────────────────────────────────────
export const BOOKING_STATUS = {
  PENDING  : "PENDING",
  CONFIRMED: "CONFIRMED",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
};

export const BOOKING_STATUS_CONFIG = {
  PENDING: {
    label : "Pending",
    icon  : "🕐",
    color : "#d97706",
    bg    : "#fffbeb",
    border: "#fde68a",
    dot   : "#f59e0b",
    description: "Waiting for provider confirmation",
  },
  CONFIRMED: {
    label : "Confirmed",
    icon  : "✅",
    color : "#0284c7",
    bg    : "#e0f2fe",
    border: "#bae6fd",
    dot   : "#0284c7",
    description: "Provider has confirmed the booking",
  },
  COMPLETED: {
    label : "Completed",
    icon  : "🏁",
    color : "#16a34a",
    bg    : "#f0fdf4",
    border: "#bbf7d0",
    dot   : "#16a34a",
    description: "Service has been delivered",
  },
  CANCELLED: {
    label : "Cancelled",
    icon  : "✕",
    color : "#dc2626",
    bg    : "#fff1f2",
    border: "#fecdd3",
    dot   : "#dc2626",
    description: "Booking was cancelled",
  },
};

// Valid status transitions — mirrors backend logic
// PENDING   → CONFIRMED | CANCELLED  (provider)
// CONFIRMED → COMPLETED | CANCELLED  (provider)
// PENDING | CONFIRMED → CANCELLED    (customer)
export const STATUS_TRANSITIONS = {
  PENDING  : ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
};

export const BOOKING_STATUS_LIST = Object.keys(BOOKING_STATUS);

// ─────────────────────────────────────────────
// API ROUTES
// Mirrors your Express route definitions exactly
// ─────────────────────────────────────────────
export const API_ROUTES = {
  // Auth
  REGISTER       : "/auth/register",
  LOGIN          : "/auth/login",
  AUTH_PROFILE   : "/auth/profile",

  // Users
  MY_PROFILE     : "/users/me",
  ALL_USERS      : "/users",
  USER_BY_ID     : (id) => `/users/${id}`,

  // Services
  ALL_SERVICES   : "/services",
  MY_SERVICES    : "/services/my",
  ADMIN_SERVICES : "/services/admin/all",
  SERVICE_BY_ID  : (id) => `/services/${id}`,

  // Bookings
  ALL_BOOKINGS   : "/bookings",
  MY_BOOKINGS    : "/bookings/my",
  BOOKING_STATUS : (id) => `/bookings/${id}/status`,
  BOOKING_CANCEL : (id) => `/bookings/${id}/cancel`,
};

// ─────────────────────────────────────────────
// NAVIGATION ROUTES
// Maps roles to their frontend paths
// ─────────────────────────────────────────────
export const NAV_ROUTES = {
  LOGIN         : "/login",
  REGISTER      : "/register",
  UNAUTHORIZED  : "/unauthorized",

  // Customer
  HOME          : "/home",
  SERVICE_DETAIL: (id) => `/service/${id}`,
  MY_BOOKINGS   : "/my-bookings",

  // Provider
  PROVIDER_DASH    : "/provider/dashboard",
  PROVIDER_SERVICES: "/provider/services",
  PROVIDER_BOOKINGS: "/provider/bookings",

  // Admin
  ADMIN_DASH    : "/admin/dashboard",
  ADMIN_USERS   : "/admin/users",
  ADMIN_SERVICES: "/admin/services",
  ADMIN_BOOKINGS: "/admin/bookings",
};

export const ROLE_HOME_ROUTES = {
  CUSTOMER: NAV_ROUTES.HOME,
  PROVIDER: NAV_ROUTES.PROVIDER_DASH,
  ADMIN   : NAV_ROUTES.ADMIN_DASH,
};

// ─────────────────────────────────────────────
// TIME SLOTS
// Used in ServiceDetailPage booking form
// ─────────────────────────────────────────────
export const TIME_SLOTS = [
  "08:00 AM - 09:00 AM",
  "09:00 AM - 10:00 AM",
  "10:00 AM - 11:00 AM",
  "11:00 AM - 12:00 PM",
  "12:00 PM - 01:00 PM",
  "02:00 PM - 03:00 PM",
  "03:00 PM - 04:00 PM",
  "04:00 PM - 05:00 PM",
  "05:00 PM - 06:00 PM",
  "06:00 PM - 07:00 PM",
];

// ─────────────────────────────────────────────
// SORT OPTIONS
// Used in service and booking filters
// ─────────────────────────────────────────────
export const SORT_OPTIONS = [
  { val: "newest",     label: "Newest First"       },
  { val: "price-low",  label: "Price: Low → High"  },
  { val: "price-high", label: "Price: High → Low"  },
];

// ─────────────────────────────────────────────
// FILTER DEFAULTS
// ─────────────────────────────────────────────
export const FILTER_ALL = "ALL";

// ─────────────────────────────────────────────
// LOCAL STORAGE KEYS
// Single place to manage all localStorage keys
// ─────────────────────────────────────────────
export const STORAGE_KEYS = {
  TOKEN: "token",
  USER : "user",
};

// ─────────────────────────────────────────────
// APP INFO
// ─────────────────────────────────────────────
export const APP = {
  NAME    : "ServeHub",
  TAGLINE : "Connecting trusted service providers with customers.",
  ICON    : "⚡",
  EMAIL   : "support@servehub.in",
  PHONE   : "+91 98765 43210",
  CITY    : "Pune, Maharashtra",
};