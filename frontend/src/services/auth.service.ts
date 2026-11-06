import { quizApiClient as apiClient } from './quizApiClient';
import type { CurrentUserResponse, RequestOtpPayload, RequestOtpResponse, VerifyOtpPayload, VerifyOtpResponse } from './types';

export const authService = {
  requestOtp: (payload: RequestOtpPayload) => apiClient.post<unknown, RequestOtpResponse>('/auth/request-otp', payload),
  verifyOtp: (payload: VerifyOtpPayload) => apiClient.post<unknown, VerifyOtpResponse>('/auth/verify-otp', payload),
  logout: () => apiClient.post<unknown, void>('/auth/logout'),
  getMe: () => apiClient.get<unknown, CurrentUserResponse>('/auth/me'),
};
