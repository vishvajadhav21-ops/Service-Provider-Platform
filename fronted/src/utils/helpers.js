// ═══════════════════════════════════════════════════════
// helpers.js
// Pure utility functions used across all pages
// ═══════════════════════════════════════════════════════

import {
  CATEGORY_CONFIG,
  BOOKING_STATUS_CONFIG,
  ROLE_CONFIG,
} from "./constants";

// ─────────────────────────────────────────────
// DATE & TIME HELPERS
// ─────────────────────────────────────────────

/**
 * Format a date string to readable Indian format
 * e.g. "2024-06-15" → "15 June 2024"
 */
export const formatDate = (dateStr) => {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day  : "numeric",
    month: "long",
    year : "numeric",
  });
};

/**
 * Format date short
 * e.g. "2024-06-15" → "15 Jun"
 */
export const formatDateShort = (dateStr) => {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day  : "numeric",
    month: "short",
  });
};

/**
 * Format date with weekday
 * e.g. "2024-06-15" → "Saturday, 15 June 2024"
 */
export const formatDateFull = (dateStr) => {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-IN", {
    weekday: "long",
    day    : "numeric",
    month  : "long",
    year   : "numeric",
  });
};

/**
 * Format date + time
 * e.g. "2024-06-15T10:30:00" → "15 Jun 2024, 10:30 AM"
 */
export const formatDateTime = (dateStr) => {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleString("en-IN", {
    day   : "numeric",
    month : "short",
    year  : "numeric",
    hour  : "2-digit",
    minute: "2-digit",
  });
};

/**
 * Get relative time
 * e.g. "2 hours ago", "3 days ago", "just now"
 */
export const getRelativeTime = (dateStr) => {
  if (!dateStr) return "—";
  const now  = new Date();
  const date = new Date(dateStr);
  const diff = Math.floor((now - date) / 1000); // seconds

  if (diff < 60)                    return "just now";
  if (diff < 3600)                  return `${Math.floor(diff / 60)} min ago`;
  if (diff < 86400)                 return `${Math.floor(diff / 3600)} hr ago`;
  if (diff < 86400 * 7)             return `${Math.floor(diff / 86400)} days ago`;
  if (diff < 86400 * 30)            return `${Math.floor(diff / (86400 * 7))} weeks ago`;
  if (diff < 86400 * 365)           return `${Math.floor(diff / (86400 * 30))} months ago`;
  return `${Math.floor(diff / (86400 * 365))} years ago`;
};

/**
 * Get today's date in YYYY-MM-DD for date input min
 */
export const getTodayISO = () => {
  return new Date().toISOString().split("T")[0];
};

/**
 * Check if a date is in the past
 */
export const isPastDate = (dateStr) => {
  return new Date(dateStr) < new Date();
};

// ─────────────────────────────────────────────
// PRICE & CURRENCY HELPERS
// ─────────────────────────────────────────────

/**
 * Format number as Indian Rupee
 * e.g. 1500 → "₹1,500"
 */
export const formatPrice = (amount) => {
  if (amount === null || amount === undefined) return "—";
  return `₹${Number(amount).toLocaleString("en-IN")}`;
};

/**
 * Format price with /hr label
 * e.g. 500 → "₹500/hr"
 */
export const formatPricePerHour = (amount) => {
  if (!amount) return "—";
  return `₹${amount}/hr`;
};

/**
 * Calculate total price
 * e.g. (500, 2) → 1000
 */
export const calculateTotal = (pricePerHour, hours = 1) => {
  return pricePerHour * hours;
};

// ─────────────────────────────────────────────
// STRING HELPERS
// ─────────────────────────────────────────────

/**
 * Capitalize first letter of each word
 * e.g. "ELECTRICIAN" → "Electrician"
 */
export const toTitleCase = (str) => {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

/**
 * Get initials from a full name
 * e.g. "John Doe" → "JD"
 */
export const getInitials = (name) => {
  if (!name) return "?";
  return name
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase())
    .slice(0, 2)
    .join("");
};

/**
 * Get first letter for avatar
 * e.g. "John Doe" → "J"
 */
export const getAvatarLetter = (name) => {
  if (!name) return "?";
  return name.charAt(0).toUpperCase();
};

/**
 * Truncate text with ellipsis
 * e.g. truncate("Hello World", 8) → "Hello Wo..."
 */
export const truncate = (str, maxLength = 50) => {
  if (!str) return "";
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength) + "...";
};

/**
 * Get first name only
 * e.g. "John Doe" → "John"
 */
export const getFirstName = (name) => {
  if (!name) return "";
  return name.split(" ")[0];
};

// ─────────────────────────────────────────────
// CATEGORY HELPERS
// ─────────────────────────────────────────────

/**
 * Get category icon
 * e.g. getCategoryIcon("ELECTRICIAN") → "⚡"
 */
export const getCategoryIcon = (category) => {
  return CATEGORY_CONFIG[category]?.icon || "🛠";
};

/**
 * Get category color
 * e.g. getCategoryColor("PLUMBER") → "#0284c7"
 */
export const getCategoryColor = (category) => {
  return CATEGORY_CONFIG[category]?.color || "#6b7280";
};

/**
 * Get full category config
 */
export const getCategoryConfig = (category) => {
  return CATEGORY_CONFIG[category] || {
    label: category, icon: "🛠", color: "#6b7280",
    bg: "#f9fafb", border: "#e5e7eb",
  };
};

// ─────────────────────────────────────────────
// BOOKING STATUS HELPERS
// ─────────────────────────────────────────────

/**
 * Get booking status config
 * e.g. getStatusConfig("PENDING") → { label, icon, color, bg, ... }
 */
export const getStatusConfig = (status) => {
  return BOOKING_STATUS_CONFIG[status] || {
    label: status, icon: "•", color: "#6b7280",
    bg: "#f9fafb", border: "#e5e7eb",
  };
};

/**
 * Check if booking can be cancelled by customer
 * Only PENDING and CONFIRMED bookings can be cancelled
 */
export const canCustomerCancel = (status) => {
  return ["PENDING", "CONFIRMED"].includes(status);
};

/**
 * Check if provider can update booking status
 * Only PENDING and CONFIRMED bookings can be updated
 */
export const canProviderUpdate = (status) => {
  return ["PENDING", "CONFIRMED"].includes(status);
};

/**
 * Check if booking is active (not done)
 */
export const isBookingActive = (status) => {
  return ["PENDING", "CONFIRMED"].includes(status);
};

// ─────────────────────────────────────────────
// ROLE HELPERS
// ─────────────────────────────────────────────

/**
 * Get role config
 * e.g. getRoleConfig("ADMIN") → { label, icon, color, ... }
 */
export const getRoleConfig = (role) => {
  return ROLE_CONFIG[role] || {
    label: role, icon: "👤", color: "#6b7280",
    bg: "#f9fafb", border: "#e5e7eb",
  };
};

/**
 * Get home route based on role
 */
export const getHomeRoute = (role) => {
  const routes = {
    CUSTOMER: "/home",
    PROVIDER: "/provider/dashboard",
    ADMIN   : "/admin/dashboard",
  };
  return routes[role] || "/login";
};

// ─────────────────────────────────────────────
// STATS HELPERS
// ─────────────────────────────────────────────

/**
 * Calculate booking stats from array
 * Returns { total, pending, confirmed, completed, cancelled, revenue }
 */
export const calcBookingStats = (bookings = []) => {
  return {
    total    : bookings.length,
    pending  : bookings.filter((b) => b.status === "PENDING").length,
    confirmed: bookings.filter((b) => b.status === "CONFIRMED").length,
    completed: bookings.filter((b) => b.status === "COMPLETED").length,
    cancelled: bookings.filter((b) => b.status === "CANCELLED").length,
    revenue  : bookings
      .filter((b) => b.status === "COMPLETED")
      .reduce((sum, b) => sum + (b.totalPrice || 0), 0),
  };
};

/**
 * Calculate service stats from array
 * Returns { total, active, inactive, byCategory, avgPrice }
 */
export const calcServiceStats = (services = []) => {
  return {
    total   : services.length,
    active  : services.filter((s) => s.isActive).length,
    inactive: services.filter((s) => !s.isActive).length,
    byCategory: {
      ELECTRICIAN: services.filter((s) => s.category === "ELECTRICIAN").length,
      PLUMBER    : services.filter((s) => s.category === "PLUMBER").length,
      TUTOR      : services.filter((s) => s.category === "TUTOR").length,
      CLEANER    : services.filter((s) => s.category === "CLEANER").length,
    },
    avgPrice: services.length
      ? Math.round(
          services.reduce((sum, s) => sum + s.pricePerHour, 0) / services.length
        )
      : 0,
  };
};

/**
 * Calculate user stats from array
 * Returns { total, customers, providers, admins, verified }
 */
export const calcUserStats = (users = []) => {
  return {
    total    : users.length,
    customers: users.filter((u) => u.role === "CUSTOMER").length,
    providers: users.filter((u) => u.role === "PROVIDER").length,
    admins   : users.filter((u) => u.role === "ADMIN").length,
    verified : users.filter((u) => u.isVerified).length,
  };
};

// ─────────────────────────────────────────────
// FILTER & SORT HELPERS
// ─────────────────────────────────────────────

/**
 * Filter services by category + search query
 */
export const filterServices = (services = [], { category = "ALL", query = "" }) => {
  return services.filter((s) => {
    const matchCategory = category === "ALL" || s.category === category;
    const q = query.toLowerCase();
    const matchSearch   =
      !q ||
      s.title?.toLowerCase().includes(q)          ||
      s.description?.toLowerCase().includes(q)    ||
      s.provider?.name?.toLowerCase().includes(q) ||
      s.category?.toLowerCase().includes(q);
    return matchCategory && matchSearch;
  });
};

/**
 * Sort services by field
 */
export const sortServices = (services = [], sortBy = "newest") => {
  return [...services].sort((a, b) => {
    if (sortBy === "price-low")  return a.pricePerHour - b.pricePerHour;
    if (sortBy === "price-high") return b.pricePerHour - a.pricePerHour;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });
};

/**
 * Filter bookings by status + category + search query
 */
export const filterBookings = (
  bookings = [],
  { status = "ALL", category = "ALL", query = "" }
) => {
  return bookings.filter((b) => {
    const matchStatus   = status === "ALL"   || b.status === status;
    const matchCategory = category === "ALL" || b.service?.category === category;
    const q = query.toLowerCase();
    const matchSearch   =
      !q ||
      b.service?.title?.toLowerCase().includes(q)  ||
      b.customer?.name?.toLowerCase().includes(q)  ||
      b.provider?.name?.toLowerCase().includes(q)  ||
      b.timeSlot?.toLowerCase().includes(q);
    return matchStatus && matchCategory && matchSearch;
  });
};

// ─────────────────────────────────────────────
// VALIDATION HELPERS
// ─────────────────────────────────────────────

/**
 * Validate email format
 */
export const isValidEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

/**
 * Validate phone number (Indian format)
 */
export const isValidPhone = (phone) => {
  return /^[6-9]\d{9}$/.test(phone.replace(/\s+/g, ""));
};

/**
 * Validate password length
 */
export const isValidPassword = (password) => {
  return password?.length >= 6;
};

/**
 * Validate service form
 * Returns error string or null
 */
export const validateServiceForm = ({ title, category, pricePerHour }) => {
  if (!title?.trim())    return "Service title is required.";
  if (!category)         return "Please select a category.";
  if (!pricePerHour || isNaN(pricePerHour) || Number(pricePerHour) <= 0)
    return "Enter a valid price per hour.";
  return null;
};

/**
 * Validate booking form
 * Returns error string or null
 */
export const validateBookingForm = ({ bookingDate, timeSlot }) => {
  if (!bookingDate) return "Please select a booking date.";
  if (isPastDate(bookingDate)) return "Booking date cannot be in the past.";
  if (!timeSlot)    return "Please select a time slot.";
  return null;
};

/**
 * Validate register form
 * Returns error string or null
 */
export const validateRegisterForm = ({ name, email, password, phone, place }) => {
  if (!name?.trim())         return "Name is required.";
  if (!isValidEmail(email))  return "Enter a valid email address.";
  if (!isValidPassword(password)) return "Password must be at least 6 characters.";
  if (!isValidPhone(phone))  return "Enter a valid 10-digit phone number.";
  if (!place?.trim())        return "City / place is required.";
  return null;
};

// ─────────────────────────────────────────────
// ERROR HELPERS
// ─────────────────────────────────────────────

/**
 * Extract error message from axios error
 */
export const getErrorMessage = (err, fallback = "Something went wrong.") => {
  return err?.response?.data?.message || err?.message || fallback;
};