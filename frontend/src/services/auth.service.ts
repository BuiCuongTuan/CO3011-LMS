import { apiClient } from "./apiClient";
import type { CurrentUserResponse, RequestOtpPayload, RequestOtpResponse, VerifyOtpPayload, VerifyOtpResponse } from "./types";

export const authService = {
  /**
   * [A5] Yêu cầu gửi mã OTP về email trường (@hcmut.edu.vn)
   * POST /api/v1/auth/request-otp
   */
  requestOtp(payload: RequestOtpPayload): Promise<RequestOtpResponse> {
    return apiClient.post("/auth/request-otp", payload);
  },

  /**
   * [A5] Xác thực mã OTP, nhận cookie HttpOnly 'lms_token' và thông tin user
   * POST /api/v1/auth/verify-otp
   */
  async verifyOtp(payload: VerifyOtpPayload): Promise<VerifyOtpResponse> {
    const res: VerifyOtpResponse = await apiClient.post("/auth/verify-otp", payload);
    if (res.token) {
      localStorage.setItem("lms_token", res.token);
    }
    return res;
  },

  /**
   * [A5] Đăng xuất và hủy phiên làm việc
   * POST /api/v1/auth/logout
   */
  async logout(): Promise<{ message: string }> {
    try {
      return await apiClient.post("/auth/logout");
    } finally {
      localStorage.removeItem("lms_token");
      localStorage.removeItem("lms_auth");
      localStorage.removeItem("lms_role");
    }
  },

  /**
   * [A5] Lấy thông tin tài khoản hiện tại từ phiên đăng nhập
   * GET /api/v1/auth/me
   */
  getMe(): Promise<CurrentUserResponse> {
    return apiClient.get("/auth/me");
  },
};

