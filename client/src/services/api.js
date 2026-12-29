import axios from "axios";

/* ==========================================
   AXIOS INSTANCE
========================================== */

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

/* ==========================================
   REQUEST INTERCEPTOR
========================================== */

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    // Preserve explicitly supplied Authorization headers.
    // Awards Voting may use its own dedicated JWT.
    if (!config.headers.Authorization && token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

/* ==========================================
   RESPONSE INTERCEPTOR
========================================== */

api.interceptors.response.use(
  (response) => response,

  (error) => {
    const status = error.response?.status;

    const authorizationHeader =
      error.config?.headers?.Authorization || "";

    const normalToken = localStorage.getItem("token");

    const isAwardVotingRequest =
      authorizationHeader !== "" &&
      authorizationHeader !== `Bearer ${normalToken}`;

    // Only clear the normal session when its own token fails.
    if (status === 401 && !isAwardVotingRequest) {
      localStorage.removeItem("token");
      localStorage.removeItem("member");
    }

    if (status === 403) {
      console.warn("Access denied.");
    }

    if (status >= 500) {
      console.error("Server error. Please try again later.");
    }

    return Promise.reject(error);
  }
);

export default api;