import axios from "axios";

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api/v1",
  withCredentials: true, // Tự động đính kèm cookie httpOnly lms_token
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const apiError = error.response?.data?.error || {
      code: "NETWORK_ERROR",
      message: "Không thể kết nối đến máy chủ.",
    };
    return Promise.reject(apiError);
  },
);
