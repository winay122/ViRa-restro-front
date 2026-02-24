import axios from "axios";
import Swal from "sweetalert2";
import { SWAL_SETTINGS } from "./Constants";
import {
  getUser,
  logOutUser,
  getLocalKey,
  setReturnURL,
} from "./commonfunction";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    "Content-Type": "application/json",
    language: getLocalKey("system_language") || "en",
  },
});

// Request Interceptor: Add Authorization token dynamically
api.interceptors.request.use(
  (config) => {
    // You can pass role via config if needed, e.g., config.role = 'admin'

    // Auto-detect role based on URL if not provided
    if (!config.role) {
      const currentPath = window.location.pathname;

      if (currentPath.startsWith("/staff")) {
        config.role = "staff";
      } else if (config.url.startsWith("/admin") || config.url.startsWith("/auth")) { // TODO: Check if this logic for /auth/admin is correct
        config.role = "admin";
      } else {
        config.role = "restaurant";
      }
    }

    const role = config.role;

    const userData = getUser(role);

    if (userData?.token) {
      config.headers.Authorization = `Bearer ${userData.token}`;
    }

    // Always ensure language header is up-to-date
    config.headers.language = getLocalKey("system_language") || "en";

    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Handle 401 globally
api.interceptors.response.use(
  (response) => {
    // Directly return response.data for convenience (like your old code)
    return response.data;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Extract role from config if passed, otherwise try default
      const role = error.config?.role || null;

      // Save current URL before logout (for redirect after login)
      setReturnURL(role);

      // Logout user
      logOutUser(role);

      // Show error toast
      Swal.fire({
        icon: "error",
        text: error.response?.data?.message || "Session expired. Please login again.",
        ...SWAL_SETTINGS,
      });

      // Optional: redirect to login after a delay
      // setTimeout(() => window.location.href = '/login', 2000);
    }

    // Always reject the promise so components can catch errors
    return Promise.reject(error);
  }
);

export default api;