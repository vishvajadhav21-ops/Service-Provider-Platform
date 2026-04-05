import { useState, useEffect, useCallback } from "react";
import {
  getAllServicesApi,
  getMyServicesApi,
  getAllServicesAdminApi,
  createServiceApi,
  updateServiceApi,
  deleteServiceApi,
} from "../api/serviceApi";
import { useAuth } from "../hooks/useAuth";

const useServices = (fetchOnMount = true) => {
  const { isProvider, isAdmin } = useAuth();

  const [services,  setServices]  = useState([]);
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState("");
  const [success,   setSuccess]   = useState("");

  // ── Filter + Search states ──
  const [filterCategory, setFilterCategory] = useState("ALL");
  const [searchQuery,    setSearchQuery]     = useState("");
  const [sortBy,         setSortBy]          = useState("newest");

  // ─────────────────────────────────────────────
  // FETCH
  // Admin    → GET /api/services/admin/all  (all incl. inactive)
  // Provider → GET /api/services/my         (own services)
  // Customer → GET /api/services            (all active, public)
  // ─────────────────────────────────────────────
  const fetchServices = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      let data;
      if (isAdmin) {
        const res = await getAllServicesAdminApi();
        data = res.data;
      } else if (isProvider) {
        const res = await getMyServicesApi();
        data = res.data;
      } else {
        const res = await getAllServicesApi();
        data = res.data;
      }
      setServices(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch services.");
    } finally {
      setLoading(false);
    }
  }, [isAdmin, isProvider]);

  useEffect(() => {
    if (fetchOnMount) fetchServices();
  }, [fetchOnMount, fetchServices]);

  // ─────────────────────────────────────────────
  // CREATE SERVICE (Provider)
  // POST /api/services
  // Body: { title, category, description, pricePerHour }
  // ─────────────────────────────────────────────
  const createService = useCallback(async (serviceData) => {
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const { data } = await createServiceApi(serviceData);
      setServices((prev) => [data.service, ...prev]);
      setSuccess("Service created successfully!");
      return { success: true, service: data.service };
    } catch (err) {
      const message = err.response?.data?.message || "Failed to create service.";
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, []);

  // ─────────────────────────────────────────────
  // UPDATE SERVICE (Provider — must own service)
  // PUT /api/services/:id
  // Body: { title, category, description, pricePerHour }
  // ─────────────────────────────────────────────
  const updateService = useCallback(async (serviceId, serviceData) => {
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const { data } = await updateServiceApi(serviceId, serviceData);
      setServices((prev) =>
        prev.map((s) => (s._id === serviceId ? data : s))
      );
      setSuccess("Service updated successfully!");
      return { success: true, service: data };
    } catch (err) {
      const message = err.response?.data?.message || "Failed to update service.";
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, []);

  // ─────────────────────────────────────────────
  // DELETE SERVICE — soft delete (Provider or Admin)
  // DELETE /api/services/:id
  // Sets isActive: false on backend
  // ─────────────────────────────────────────────
  const deleteService = useCallback(async (serviceId) => {
    setError("");
    setSuccess("");
    try {
      await deleteServiceApi(serviceId);
      // Remove from list for provider
      // For admin keep it but mark inactive
      if (isAdmin) {
        setServices((prev) =>
          prev.map((s) =>
            s._id === serviceId ? { ...s, isActive: false } : s
          )
        );
      } else {
        setServices((prev) => prev.filter((s) => s._id !== serviceId));
      }
      setSuccess("Service deactivated successfully.");
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || "Failed to deactivate service.";
      setError(message);
      return { success: false, message };
    }
  }, [isAdmin]);

  // ─────────────────────────────────────────────
  // CLEAR MESSAGES
  // ─────────────────────────────────────────────
  const clearMessages = useCallback(() => {
    setError("");
    setSuccess("");
  }, []);

  // ─────────────────────────────────────────────
  // FILTERED + SORTED SERVICES
  // Filter by category + search query
  // Sort by newest | price-low | price-high
  // All done client-side
  // ─────────────────────────────────────────────
  const filteredServices = services
    .filter((s) => {
      const matchCategory =
        filterCategory === "ALL" || s.category === filterCategory;

      const query = searchQuery.toLowerCase();
      const matchSearch =
        !query ||
        s.title?.toLowerCase().includes(query)           ||
        s.description?.toLowerCase().includes(query)     ||
        s.provider?.name?.toLowerCase().includes(query)  ||
        s.category?.toLowerCase().includes(query);

      return matchCategory && matchSearch;
    })
    .sort((a, b) => {
      if (sortBy === "price-low")  return a.pricePerHour - b.pricePerHour;
      if (sortBy === "price-high") return b.pricePerHour - a.pricePerHour;
      // newest — default
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

  // ─────────────────────────────────────────────
  // STATS — used in provider + admin dashboards
  // ─────────────────────────────────────────────
  const stats = {
    total         : services.length,
    active        : services.filter((s) => s.isActive).length,
    inactive      : services.filter((s) => !s.isActive).length,
    byCategory    : {
      ELECTRICIAN : services.filter((s) => s.category === "ELECTRICIAN").length,
      PLUMBER     : services.filter((s) => s.category === "PLUMBER").length,
      TUTOR       : services.filter((s) => s.category === "TUTOR").length,
      CLEANER     : services.filter((s) => s.category === "CLEANER").length,
    },
    avgPrice      : services.length
      ? Math.round(
          services.reduce((sum, s) => sum + s.pricePerHour, 0) / services.length
        )
      : 0,
  };

  return {
    // Data
    services,
    filteredServices,
    stats,
    // States
    loading,
    error,
    success,
    // Filters
    filterCategory,
    searchQuery,
    sortBy,
    setFilterCategory,
    setSearchQuery,
    setSortBy,
    // Actions
    fetchServices,
    createService,
    updateService,
    deleteService,
    clearMessages,
  };
};

export default useServices;