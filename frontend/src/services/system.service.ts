import { apiClient } from "./apiClient";
import type { HealthResponse } from "./types";

export const systemService = {
  /**
   * [A1] Kiểm tra tình trạng máy chủ và kết nối CSDL PostgreSQL
   * GET /api/v1/health
   */
  getHealth(): Promise<HealthResponse> {
    return apiClient.get("/health");
  },
};

