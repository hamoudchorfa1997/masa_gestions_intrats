import axios from "axios";

const apiClient = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    // We can add auth tokens here if needed in the future
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle specific error codes here (e.g., 401 for unauthorized)
    if (error.response?.status === 401) {
      // Redirect to login or handle logout
    }
    return Promise.reject(error);
  }
);

export default apiClient;
