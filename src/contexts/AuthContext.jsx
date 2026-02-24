// src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from "react";
import { getLocalKey, removeLocalKey, setLocalKey } from "../utils/commonfunction";
import { useTheme } from "./ThemeContext";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

const allRoles = ["admin", "super_admin", "restaurant", "staff"];

export const AuthProvider = ({ children }) => {
  const [adminUser, setAdminUser] = useState(null);
  const [restaurantUser, setRestaurantUser] = useState(null);
  const [currentRole, setCurrentRole] = useState(null);
  const [loading, setLoading] = useState(true);

  // Theme context for dynamic branding
  const { updateBrandColor } = useTheme();

  // Load all role data from localStorage on mount
  useEffect(() => {
    const loadAllUsers = () => {
      let foundRole = null;

      allRoles.forEach((role) => {
        const stored = getLocalKey(role);
        if (stored) {
          try {
            const userData = JSON.parse(stored);
            if (userData.token && userData.expiresAt && Date.now() > userData.expiresAt) {
              // Expired → remove
              logout(role);
              removeLocalKey(role);

              return; // skip this role
            }
            if (userData && userData.token) {
              // super_admin → treat as admin
              if (role === "super_admin" || role === "admin") {
                setAdminUser(userData);
                if (!foundRole) foundRole = "admin";
              }
              if (role === "restaurant" || role === "staff") {
                setRestaurantUser(userData);
                if (!foundRole) foundRole = "restaurant"; // default to restaurant group

                // Restore Brand Color
                const savedColor = userData.primaryColor || userData.brand_color;
                const defaultColor = "#465fff"; // Default Brand Blue

                if (savedColor) {
                  updateBrandColor(savedColor);
                } else {
                  updateBrandColor(defaultColor);
                }
              }
            }
          } catch (e) {
            console.error(`Failed to parse ${role} data`, e);
            removeLocalKey(role);
          }
        }
      });

      // Auto-detect current role from URL path OR available keys
      // Since we now enforce single session, we can shorter this.

      const adminKey = getLocalKey('admin');
      const restaurantKey = getLocalKey('restaurant');
      const staffKey = getLocalKey('staff');

      const path = window.location.pathname;

      if (path.startsWith("/admin")) {
        if (adminKey) foundRole = "admin";
      }
      else if (path.startsWith("/restaurant")) {
        // Always prioritize Restaurant Owner if they have a session, 
        // because Owner generally has access to everything under /restaurant.
        if (restaurantKey) foundRole = "restaurant";
        else if (staffKey) foundRole = "staff"; // Only fallback to staff if NO restaurant session
      }
      else if (path.startsWith("/staff")) {
        foundRole = "staff";
      }

      // Fallback: if path is generic/root, find ANY active role
      if (!foundRole) {
        if (adminKey) foundRole = "admin";
        else if (restaurantKey) foundRole = "restaurant";
        else if (staffKey) foundRole = "staff";
      }

      setCurrentRole(foundRole);
      setLoading(false);
    };

    loadAllUsers();
  }, []);

  // Get current active user based on currentRole
  const getCurrentUser = () => {
    if (currentRole === "admin" || currentRole === "super_admin") return adminUser;
    if (currentRole === "restaurant" || currentRole === "staff") return restaurantUser;
    return null;
  };

  // Login: Save data based on user's ACTUAL role (source of truth)
  const login = (userData, role) => {
    // We prefer the role from the backend user data
    const userRole = userData.role || role;

    if (!userRole) throw new Error("Role is required for login");

    console.log("[AuthContext] Login logic for role:", userRole);

    // Support concurrent sessions: Do NOT clear other roles here.
    // The detect logic in useEffect will handle prioritization for currentRole.

    if (userRole === "restaurant" || userRole === "staff") {
      setLocalKey(userRole, JSON.stringify(userData)); // Save to specific key
      setRestaurantUser(userData);
      setAdminUser(null); // Ensure admin is clear

      // Dynamic Brand Color Logic
      const defaultColor = "#465fff"; // Default Brand Blue
      const savedColor = userData.primaryColor || userData.brand_color;

      if (savedColor) {
        updateBrandColor(savedColor);
      } else {
        updateBrandColor(defaultColor);
      }

      setCurrentRole(userRole);
    }
    else if (userRole === "admin" || userRole === "super_admin") {
      setLocalKey("admin", JSON.stringify(userData));
      setAdminUser(userData);
      setRestaurantUser(null); // Ensure restaurant is clear

      // Also store explicit super_admin key if needed
      if (userRole === "super_admin") {
        setLocalKey("super_admin", JSON.stringify(userData));
      }

      setCurrentRole("admin");
    }
  };

  // Logout specific role or current
  const logout = (role) => {
    const safeRole = role || currentRole;
    if (safeRole) {
      removeLocalKey(safeRole);
    }

    // Explicitly clean up others to be safe - REMOVED for concurrent sessions
    // if (safeRole === 'staff') removeLocalKey('staff');
    // if (safeRole === 'restaurant') removeLocalKey('restaurant');

    if (safeRole === "admin" || safeRole === "super_admin") {
      setAdminUser(null);
    } else if (safeRole === "restaurant" || safeRole === "staff") {
      setRestaurantUser(null);
      // RESET BRAND COLOR on logout
      updateBrandColor(null);
    }

    if (safeRole === currentRole || (safeRole === "super_admin" && currentRole === "admin")) {
      // If logging out current role, remove active state
      setCurrentRole(null);
    }
  };

  // Update user data for a specific role (used after profile edit)
  const updateUser = (updatedData, role) => {
    const safeRole = role || currentRole;
    if (!safeRole) return;

    const current = getCurrentUser();
    if (!current) return;

    const newData = { ...current, ...updatedData };

    // Save to localStorage
    localStorage.setItem(safeRole, JSON.stringify(newData));

    // Update state
    if (safeRole === "admin" || safeRole === "super_admin") {
      setAdminUser(newData);
    } else if (safeRole === "restaurant") {
      setRestaurantUser(newData);

      // Update theme if brand color changed
      if (updatedData.primaryColor) {
        updateBrandColor(updatedData.primaryColor);
      } else if (updatedData.brand_color) {
        updateBrandColor(updatedData.brand_color);
      }
    }
  };

  const currentUser = getCurrentUser();

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        currentRole,
        adminUser,
        restaurantUser,
        login,
        logout,
        updateUser,
        setCurrentRole,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};