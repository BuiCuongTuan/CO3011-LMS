import { apiClient } from "./apiClient";
import type { NotificationItem, UnreadCountResponse } from "./types";

export const notificationService = {
  /**
   * [A11] Lấy danh sách thông báo in-app của tài khoản hiện tại
   * GET /api/v1/notifications
   */
  getNotifications(params?: { unreadOnly?: boolean; page?: number; limit?: number }): Promise<NotificationItem[]> {
    return apiClient.get("/notifications", { params });
  },

  /**
   * [A11] Lấy số lượng thông báo chưa đọc (phục vụ hiển thị badge trên Navbar)
   * GET /api/v1/notifications/unread-count
   */
  getUnreadCount(): Promise<UnreadCountResponse> {
    return apiClient.get("/notifications/unread-count");
  },

  /**
   * [A11] Đánh dấu một thông báo là đã đọc
   * PATCH /api/v1/notifications/:notificationId/read
   */
  markAsRead(notificationId: string | number): Promise<NotificationItem> {
    return apiClient.patch(`/notifications/${notificationId}/read`);
  },

  /**
   * [A11] Đánh dấu tất cả thông báo là đã đọc
   * POST /api/v1/notifications/read-all
   */
  markAllAsRead(): Promise<{ message: string }> {
    return apiClient.post("/notifications/read-all");
  },
};

