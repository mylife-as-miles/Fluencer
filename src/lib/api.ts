import axios, { AxiosInstance, AxiosError, AxiosResponse } from "axios";
import useAuthStore from "./authStore";
import Cookies from "js-cookie";

const baseURL = process.env.NEXT_PUBLIC_API_BASE_URL || "/api";

const api: AxiosInstance = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// Create a plain axios instance for token refresh (no interceptors)
const plainAxios = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

api.interceptors.request.use(
  async (config) => {
    // Skip refresh logic for auth endpoints (login, register, password reset, refresh itself)
    const skipAuthEndpoints = [
      "/auth/login",
      "/auth/register",
      "/auth/password",
      "/auth/token/refresh",
    ];
    const url = config.url || "";
    if (skipAuthEndpoints.some((endpoint) => url.includes(endpoint))) {
      return config;
    }

    const accessToken = Cookies.get("access_token");
    const expiry = Number(Cookies.get("access_token_expiry") || "0");
    const now = Date.now();

    // If no access token, skip refresh logic
    if (!accessToken) {
      return config;
    }

    // If token expires in less than 30 minutes, refresh it
    if (expiry && expiry - now < 30 * 60 * 1000) {
      const refreshToken = Cookies.get("refresh_token");
      if (refreshToken) {
        try {
          // Use plainAxios to avoid infinite interceptor loop
          const res = await plainAxios.post("/api/auth/token/refresh/", {
            refresh: refreshToken,
          });
          const { access, expires_in } = res.data || {};
          if (access && expires_in) {
            Cookies.set("access_token", access, {
              expires: expires_in / 86400,
            });
            const newExpiry = Date.now() + expires_in * 1000;
            Cookies.set("access_token_expiry", newExpiry.toString(), {
              expires: 7,
            });
            config.headers = config.headers || {};
            config.headers.Authorization = `Bearer ${access}`;
          } else {
            throw new Error("Invalid refresh response");
          }
        } catch {
          // If refresh fails, clear tokens and redirect to login
          const clearAccessToken = useAuthStore.getState().clearAccessToken;
          clearAccessToken();
          Cookies.remove("access_token");
          Cookies.remove("refresh_token");
          Cookies.remove("access_token_expiry");
          if (typeof window !== "undefined") {
            window.location.href = "/login";
          }
        }
      }
    } else if (accessToken && config.headers) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response: AxiosResponse) => {
    // Check for X-New-Token header and update token if present
    try {
      const newToken = response.headers && response.headers["x-new-token"];
      if (newToken) {
        Cookies.set("access_token", newToken);
        // Optionally, update expiry if your backend provides it in another header
      }
    } catch {
      // Silently ignore header errors
    }
    return response;
  },
  async (error: AxiosError) => {
    if (error.response && error.response.status === 401) {
      // Handle token expiration or unauthorized access
      const clearAccessToken = useAuthStore.getState().clearAccessToken;
      clearAccessToken();
      Cookies.remove("access_token");
      // Redirect user to login page
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;
