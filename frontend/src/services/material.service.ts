import { apiClient } from "./apiClient";
import type { MaterialItem, MaterialKind, UpdateMaterialPayload } from "./types";

export const materialService = {
  /**
   * [A7] Lấy danh sách tài liệu học tập của môn học
   * GET /api/v1/courses/:courseId/materials
   */
  getMaterials(courseId: string): Promise<MaterialItem[]> {
    return apiClient.get(`/courses/${courseId}/materials`);
  },

  /**
   * [A7] Đăng tải tài liệu học tập (file đính kèm hoặc liên kết)
   * POST /api/v1/courses/:courseId/materials
   */
  uploadMaterial(
    courseId: string,
    payload: { title: string; chapter?: string; kind: MaterialKind; linkUrl?: string; file?: File }
  ): Promise<MaterialItem> {
    if (payload.file) {
      const formData = new FormData();
      formData.append("title", payload.title);
      formData.append("kind", payload.kind);
      if (payload.chapter) formData.append("chapter", payload.chapter);
      if (payload.linkUrl) formData.append("linkUrl", payload.linkUrl);
      formData.append("file", payload.file);

      return apiClient.post(`/courses/${courseId}/materials`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      timeout: 120000,
      });
    }

    return apiClient.post(`/courses/${courseId}/materials`, payload);
  },

  /**
   * [A7] Cập nhật thông tin tài liệu
   * PATCH /api/v1/materials/:materialId
   */
  updateMaterial(materialId: string, payload: UpdateMaterialPayload): Promise<MaterialItem> {
    return apiClient.patch(`/materials/${materialId}`, payload);
  },

  /**
   * [A7] Xóa tài liệu khỏi môn học
   * DELETE /api/v1/materials/:materialId
   */
  deleteMaterial(materialId: string): Promise<{ message: string }> {
    return apiClient.delete(`/materials/${materialId}`);
  },

  /**
   * [A7] Đường dẫn tải tệp đính kèm (hỗ trợ kiểm tra quyền tại Backend theo ADR-06)
   * GET /api/v1/files/:fileId/download
   */
  getFileDownloadUrl(fileId: string): string {
    const base = import.meta.env.VITE_API_BASE_URL || "/api/v1";
    return `${base}/files/${fileId}/download`;
  },

  /** Tải nội dung file dạng blob (có kiểm tra quyền); lỗi được chuẩn hóa bởi apiClient */
  fetchFile(fileId: string, inline = false): Promise<Blob> {
    return apiClient.get(`/files/${fileId}/download`, {
      params: inline ? { inline: 1 } : undefined,
      responseType: "blob",
      timeout: 120000,
    });
  },

  /** Đường dẫn xem trực tiếp (chỉ PDF) để mở ở tab mới */
  getFilePreviewUrl(fileId: string): string {
    return `${this.getFileDownloadUrl(fileId)}?inline=1`;
  },
};

