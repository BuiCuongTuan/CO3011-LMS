import { apiClient } from "./apiClient";
import type {
  ImportCoursesPayload,
  ImportCoursesResponse,
  CourseClassItem,
  CourseItem,
  CourseMemberItem,
  CreateCoursePayload,
  UpdateCoursePayload,
} from "./types";

export const courseService = {
  /**
   * [A7] Lấy danh sách môn học của người dùng hiện tại
   * GET /api/v1/courses
   */
  getCourses(params?: { semester?: string }): Promise<CourseItem[]> {
    return apiClient.get("/courses", { params });
  },

  /**
   * [A7] Xem chi tiết môn học
   * GET /api/v1/courses/:courseId
   */
  getCourseById(courseId: string): Promise<CourseItem> {
    return apiClient.get(`/courses/${courseId}`);
  },

  /**
   * [A7] Tạo môn học mới (Admin)
   * POST /api/v1/courses
   */
  createCourse(payload: CreateCoursePayload): Promise<CourseItem> {
    return apiClient.post("/courses", payload);
  },

  /**
   * [A7] Cập nhật thông tin môn học
   * PATCH /api/v1/courses/:courseId
   */
  updateCourse(courseId: string, payload: UpdateCoursePayload): Promise<CourseItem> {
    return apiClient.patch(`/courses/${courseId}`, payload);
  },

  /**
   * [A7] Xem danh sách thành viên (giảng viên, sinh viên) của lớp học phần
   * GET /api/v1/courses/:courseId/members
   */
  getCourseMembers(courseId: string, classId?: string): Promise<CourseMemberItem[]> {
    return apiClient.get(`/courses/${courseId}/members`, { params: { classId } });
  },

  importCourses(payload: ImportCoursesPayload): Promise<ImportCoursesResponse> {
    return apiClient.post('/courses/import', payload, { timeout: 120000 });
  },

  getCourseClasses(courseId: string): Promise<CourseClassItem[]> {
    return apiClient.get(`/courses/${courseId}/classes`);
  },
};
