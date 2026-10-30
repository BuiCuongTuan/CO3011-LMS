import axios, { AxiosError } from "axios";
import type { ApiError, ApiErrorResponse } from "./types";

/**
 * Cấu hình Axios Instance tập trung kết nối LMS Backend
 * Tuân thủ ADR-03 & ADR-05 trong docs/architecture.md:
 * - Base URL: /api/v1 (hoặc qua biến môi trường VITE_API_BASE_URL)
 * - withCredentials: true (bắt buộc để gửi/nhận cookie HttpOnly 'lms_token')
 * - Hỗ trợ song song Header Authorization: Bearer <token>
 * - Interceptors bắt và chuẩn hóa lỗi theo schema { error: { code, message, details } }
 */
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api/v1",
  withCredentials: true,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

// -------------------------------------------------------------
// Request Interceptor: Gắn token Bearer dự phòng nếu có
// -------------------------------------------------------------
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("lms_token");
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// -------------------------------------------------------------
// Response Interceptor: Chuẩn hóa dữ liệu trả về & Bắt lỗi tập trung
// -------------------------------------------------------------
apiClient.interceptors.response.use(
  (response) => {
    // Trả về trực tiếp phần payload data để các service không phải gọi .data
    return response.data;
  },
  (error: AxiosError<ApiErrorResponse>) => {
    const status = error.response?.status;
    const responseData = error.response?.data;

    let apiError: ApiError;

    if (responseData && responseData.error) {
      apiError = responseData.error;
    } else {
      // Trường hợp lỗi mạng, timeout hoặc server không trả về JSON chuẩn
      apiError = {
        code: status ? `HTTP_${status}` : "NETWORK_ERROR",
        message:
          status === 404
            ? "Không tìm thấy tài nguyên yêu cầu (404)."
            : status === 500
            ? "Máy chủ gặp sự cố nội bộ. Vui lòng thử lại sau."
            : status === 503
            ? "Cơ sở dữ liệu hoặc dịch vụ máy chủ tạm thời không phản hồi."
            : error.message || "Lỗi kết nối máy chủ.",
      };
    }

    // Xử lý tự động khi phiên hết hạn (401 UNAUTHORIZED)
    if (status === 401) {
      localStorage.removeItem("lms_auth");
      localStorage.removeItem("lms_token");
      // Phát sự kiện toàn cục để App/Context có thể xử lý đăng xuất nếu cần
      window.dispatchEvent(new CustomEvent("lms:unauthorized", { detail: apiError }));
    }

    return Promise.reject(apiError);
  }
);

/**
 * Trích xuất thông điệp lỗi thân thiện với người dùng từ exception bất kỳ
 */
export function getApiErrorMessage(err: unknown, fallback = "Đã xảy ra lỗi không xác định."): string {
  if (!err) return fallback;
  if (typeof err === "string") return err;
  if (typeof err === "object" && "message" in err && typeof (err as { message: unknown }).message === "string") {
    return (err as { message: string }).message;
  }
  return fallback;
}

