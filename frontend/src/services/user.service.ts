import { apiClient } from "./apiClient";
import type {
  CreateUserPayload,
  ImportUsersResponse,
  UpdateUserPayload,
  UserItem,
  UserQueryFilter,
  UsersListResponse,
} from "./types";

export const userService = {
  /**
   * [A6] Lấy danh sách tài khoản kèm bộ lọc vai trò, trạng thái, tìm kiếm, phân trang
   * GET /api/v1/users
   */
  getUsers(filter?: UserQueryFilter): Promise<UsersListResponse> {
    return apiClient.get("/users", { params: filter });
  },

  /**
   * [A6] Khởi tạo tài khoản mới (Admin)
   * POST /api/v1/users
   */
  createUser(payload: CreateUserPayload): Promise<UserItem> {
    return apiClient.post("/users", payload);
  },

  /**
   * [A6] Nhập danh sách tài khoản hàng loạt từ tệp CSV / Excel
   * POST /api/v1/users/import
   */
  importUsers(file: File): Promise<ImportUsersResponse> {
    const formData = new FormData();
    formData.append("file", file);
    return apiClient.post("/users/import", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  /**
   * [A6] Xem thông tin chi tiết một tài khoản
   * GET /api/v1/users/:userId
   */
  getUserById(userId: string): Promise<UserItem> {
    return apiClient.get(`/users/${userId}`);
  },

  /**
   * [A6] Cập nhật thông tin / trạng thái khóa (ACTIVE/DISABLED) tài khoản
   * PATCH /api/v1/users/:userId
   */
  updateUser(userId: string, payload: UpdateUserPayload): Promise<UserItem> {
    return apiClient.patch(`/users/${userId}`, payload);
  },
};

