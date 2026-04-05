import { createContext,  useReducer, useEffect, useCallback } from "react";

// ─────────────────────────────────────────────
// 1. INITIAL STATE
// ─────────────────────────────────────────────
const initialState = {
  user: null,             // { id, name, email, role, place }
  token: null,            // JWT string
  isAuthenticated: false,
  isLoading: true,        // hydrating from localStorage on first mount
  error: null,
};

// ─────────────────────────────────────────────
// 2. ACTION TYPES
// ─────────────────────────────────────────────
const AUTH_ACTIONS = {
  HYDRATE_DONE  : "HYDRATE_DONE",
  LOGIN_SUCCESS : "LOGIN_SUCCESS",
  LOGOUT        : "LOGOUT",
  UPDATE_USER   : "UPDATE_USER",
  SET_ERROR     : "SET_ERROR",
  CLEAR_ERROR   : "CLEAR_ERROR",
};

// ─────────────────────────────────────────────
// 3. REDUCER
// ─────────────────────────────────────────────
const authReducer = (state, action) => {
  switch (action.type) {

    case AUTH_ACTIONS.HYDRATE_DONE:
      return {
        ...state,
        isLoading      : false,
        user           : action.payload.user,
        token          : action.payload.token,
        isAuthenticated: !!action.payload.token,
      };

    case AUTH_ACTIONS.LOGIN_SUCCESS:
      return {
        ...state,
        isLoading      : false,
        isAuthenticated: true,
        user           : action.payload.user,
        token          : action.payload.token,
        error          : null,
      };

    case AUTH_ACTIONS.LOGOUT:
      return { ...initialState, isLoading: false };

    case AUTH_ACTIONS.UPDATE_USER:
      return {
        ...state,
        user: { ...state.user, ...action.payload },
      };

    case AUTH_ACTIONS.SET_ERROR:
      return { ...state, error: action.payload, isLoading: false };

    case AUTH_ACTIONS.CLEAR_ERROR:
      return { ...state, error: null };

    default:
      return state;
  }
};

// ─────────────────────────────────────────────
// 4. CREATE CONTEXT
// ─────────────────────────────────────────────
const AuthContext = createContext(null);

// ─────────────────────────────────────────────
// 5. PROVIDER
// ─────────────────────────────────────────────
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Hydrate token + user from localStorage on app start
  useEffect(() => {
    try {
      const token = localStorage.getItem("token");
      const user  = JSON.parse(localStorage.getItem("user") || "null");
      dispatch({ type: AUTH_ACTIONS.HYDRATE_DONE, payload: { token, user } });
    } catch {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      dispatch({ type: AUTH_ACTIONS.HYDRATE_DONE, payload: { token: null, user: null } });
    }
  }, []);

  // Call this after login / register API response
  const login = useCallback((token, user) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
    dispatch({ type: AUTH_ACTIONS.LOGIN_SUCCESS, payload: { token, user } });
  }, []);

  // Clears everything
  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    dispatch({ type: AUTH_ACTIONS.LOGOUT });
  }, []);

  // Call after PUT /api/users/me to keep local state in sync
  const updateUser = useCallback((updatedFields) => {
    const merged = { ...state.user, ...updatedFields };
    localStorage.setItem("user", JSON.stringify(merged));
    dispatch({ type: AUTH_ACTIONS.UPDATE_USER, payload: updatedFields });
  }, [state.user]);

  // Role booleans — used in ProtectedRoute + UI conditionals
  const isCustomer = state.user?.role === "CUSTOMER";
  const isProvider = state.user?.role === "PROVIDER";
  const isAdmin    = state.user?.role === "ADMIN";

  const setError   = useCallback((msg) => dispatch({ type: AUTH_ACTIONS.SET_ERROR, payload: msg }), []);
  const clearError = useCallback(() => dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR }), []);

  return (
    <AuthContext.Provider
      value={{
        user           : state.user,
        token          : state.token,
        isAuthenticated: state.isAuthenticated,
        isLoading      : state.isLoading,
        error          : state.error,
        isCustomer,
        isProvider,
        isAdmin,
        login,
        logout,
        updateUser,
        setError,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// ─────────────────────────────────────────────
// 6. useAuth HOOK  — no separate file needed
// ─────────────────────────────────────────────


export default AuthContext;