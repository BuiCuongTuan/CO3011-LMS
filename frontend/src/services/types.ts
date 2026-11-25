/**
 * Định nghĩa các DTO và cấu trúc dữ liệu API phản ánh đặc tả OpenAPI 3.0.3 (docs/openapi.yaml)
 */

export type UserRole = "ADMIN" | "LECTURER" | "STUDENT";
export type AccountStatus = "ACTIVE" | "INVITED" | "DISABLED";
export type AssignmentType = "FILE" | "QUIZ";
export type MaterialKind = "slide" | "pdf" | "video" | "link" | "doc";

// Cấu trúc lỗi đồng nhất chuẩn OpenAPI
export interface ApiError {
  code: string;
  message: string;
  details?: Array<{ field?: string; message: string }>;
}

export interface ApiErrorResponse {
  error: ApiError;
}

// -------------------------------------------------------------
// 1. System
// -------------------------------------------------------------
export interface HealthResponse {
  status: "ok" | string;
  db: "connected" | string;
  timestamp: string;
}

// -------------------------------------------------------------
// 2. Auth (A5)
// -------------------------------------------------------------
export interface RequestOtpPayload {
  email: string;
}

export interface RequestOtpResponse {
  message: string;
}

export interface VerifyOtpPayload {
  email: string;
  code: string;
}

export interface AuthUser {
  id: number;
  email: string;
  fullName: string;
  studentCode: string | null;
  role: UserRole;
  status: AccountStatus;
  demo?: { accountEmail: string; activeRole: UserRole | 'ACCOUNT'; roles: UserRole[] };
}

export interface VerifyOtpResponse {
  user: AuthUser;
}

export interface CurrentUserResponse {
  user: AuthUser;
}

// -------------------------------------------------------------
// 3. Users (A6)
// -------------------------------------------------------------
export interface UserQueryFilter {
  role?: UserRole;
  status?: AccountStatus;
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface UserItem extends AuthUser {
  createdAt: string;
  lastLoginAt: string | null;
}

export interface UsersListResponse {
  items: UserItem[];
  total: number;
  page: number;
  pageSize: number;
}

export interface CreateUserPayload {
  email: string;
  fullName: string;
  studentCode?: string | null;
  role: UserRole;
}

export interface UpdateUserPayload {
  fullName?: string;
  studentCode?: string | null;
  status?: AccountStatus;
  role?: UserRole;
}

export interface ImportUsersResponse {
  createdCount: number;
  skippedCount: number;
  items: UserItem[];
}

// -------------------------------------------------------------
// 4. Courses (A7)
// -------------------------------------------------------------
export interface CourseItem {
  id: string;
  code: string;
  name: string;
  semester: string;
  description?: string;
  lecturer?: {
    id: string;
    name: string;
    email: string;
  };
  studentCount?: number;
}

export interface CreateCoursePayload {
  code: string;
  name: string;
  semester: string;
  description?: string;
}

export interface UpdateCoursePayload {
  name?: string;
  semester?: string;
  description?: string;
}

export interface CourseMemberItem {
  id: string;
  userId: string;
  courseId: string;
  role: "LECTURER" | "STUDENT";
  user: {
    id: string;
    name: string;
    email: string;
    code: string;
  };
}

export interface ImportCoursesPayload {
  courses: {
    code: string;
    name: string;
    semester: string;
    classes: {
      code: string;
      lecturers: { email: string; fullName: string }[];
      students: { email: string; fullName: string; studentCode: string }[];
    }[];
  }[];
}

export interface CourseClassItem {
  id: string;
  courseId: string;
  code: string;
  studentCount: number;
  lecturers: { id: string; name: string; email: string }[];
}

export interface ImportCoursesResponse {
  createdCourseCount: number;
  createdClassCount: number;
  createdUserCount: number;
  addedCourseMemberCount: number;
  addedClassMemberCount: number;
  skippedClassMemberCount: number;
  items: { courseId: string; classId: string; code: string; lecturerCount: number; studentCount: number }[];
}

// -------------------------------------------------------------
// 5. Materials & Files (A7)
// -------------------------------------------------------------
export interface FileMetadata {
  id: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  uploadedAt: string;
}

export interface MaterialItem {
  id: string;
  courseId: string;
  title: string;
  chapter?: string | null;
  kind: MaterialKind;
  linkUrl?: string;
  fileId?: string;
  file?: FileMetadata;
  createdAt: string;
}

export interface CreateMaterialPayload {
  title: string;
  chapter?: string;
  kind: MaterialKind;
  linkUrl?: string;
  file?: File;
}

export interface UpdateMaterialPayload {
  title?: string;
  chapter?: string;
  linkUrl?: string;
}

// -------------------------------------------------------------
// 6. Assignments & Quiz (A8a, A8b)
// -------------------------------------------------------------
export interface AssignmentItem {
  id: string;
  courseId: string;
  title: string;
  description?: string;
  type: AssignmentType;
  deadlineAt: string;
  allowLate: boolean;
  maxScore: number;
  durationMinutes?: number;
  isPublished: boolean;
  publishedAt?: string | null;
  attachments?: FileMetadata[];
  submissionCount?: {
    total: number;
    submitted: number;
    graded: number;
    late?: number;
  };
}

export interface CreateAssignmentPayload {
  title: string;
  description?: string;
  type: AssignmentType;
  deadlineAt: string;
  allowLate: boolean;
  maxScore: number;
  durationMinutes?: number;
}

export interface UpdateAssignmentPayload extends Partial<CreateAssignmentPayload> {
  isPublished?: boolean;
}

export interface QuizChoiceDto {
  id: number;
  content: string;
  isCorrect?: boolean;
  position: number;
}

export interface QuizQuestionDto {
  id: number;
  content: string;
  points: number;
  position: number;
  options: QuizChoiceDto[];
}

export interface QuizQuestionsResponse {
  items: QuizQuestionDto[];
}

export interface QuizQuestionInput {
  content: string;
  points: number;
  options: { content: string; isCorrect: boolean }[];
}

export interface QuizSummary {
  id: string | number;
  courseId: string | number;
  title: string;
  type: AssignmentType;
  description?: string | null;
  deadlineAt: string;
  allowLate: boolean;
  maxScore: number;
  publishedAt?: string | null;
}

export interface CreateQuizInput {
  title: string;
  description: string | null;
  deadlineAt: string;
  allowLate: boolean;
  maxScore: number;
}

export interface QuizSubmission {
  id: number;
  assignmentId: number;
  studentId: number;
  attemptNo: number;
  status: "SUBMITTED" | "GRADED";
  isLate: boolean;
  submittedAt: string;
  score: number | null;
  gradedAt: string | null;
  gradedBy: number | null;
  note: string | null;
  feedback: string | null;
  file: null;
}

// -------------------------------------------------------------
// 7. Submissions & Grading (A9a, A10)
// -------------------------------------------------------------
export interface SubmissionItem {
  requestId?: string | null;
  status?: 'SUBMITTED' | 'GRADED';
  note?: string | null;
  id: string;
  assignmentId: string;
  studentId: string;
  student?: {
    id: string;
    name: string;
    code: string;
    email: string;
  };
  submittedAt: string;
  isLate: boolean;
  attemptNo: number;
  score?: number | null;
  feedback?: string | null;
  gradedAt?: string | null;
  file?: FileMetadata;
}

export interface GradeSubmissionPayload {
  score: number;
  feedback?: string;
}

export interface QuizAnswerSubmissionPayload {
  answers: { questionId: number; selectedOptionIds: number[] }[];
}

// -------------------------------------------------------------
// 8. Reports (A12)
// -------------------------------------------------------------
export interface SubmissionStatusItem {
  studentId: number;
  fullName: string;
  email: string;
  studentCode: string | null;
  hasSubmitted: boolean;
  latestSubmission: { id: number; assignmentId: number; studentId: number; attemptNo: number; status: "SUBMITTED" | "GRADED"; isLate: boolean; submittedAt: string; score: number | null; feedback: string | null; note: string | null } | null;
}
export interface SubmissionStatusResponse {
  assignmentId: number; totalStudents: number; submittedCount: number; lateCount: number; gradedCount: number;
  items: SubmissionStatusItem[];
}
export interface GradebookAssignment { id: number; title: string; type: "FILE" | "QUIZ"; maxScore: number; deadlineAt: string }
export interface GradebookItem {
  studentId: number; fullName: string; email: string; studentCode: string | null; average10: number | null;
  grades: { assignmentId: number; status: "NOT_SUBMITTED" | "SUBMITTED" | "GRADED"; score: number | null; isLate: boolean | null; attemptNo: number | null; submissionId: number | null; submittedAt: string | null }[];
}
export interface SubmissionWeek { weekStart: string; count: number }
export interface GradebookResponse {
  courseId: number; course: { code: string; name: string }; assignments: GradebookAssignment[]; rows: GradebookItem[];
  weeks: SubmissionWeek[]; averageRule: string;
}

// -------------------------------------------------------------
// 9. Notifications (A11)
// -------------------------------------------------------------
export type NotificationType = "ASSIGNMENT_PUBLISHED" | "SUBMISSION_GRADED";

export interface NotificationItem {
  id: number;
  type: NotificationType;
  title: string;
  message: string;
  courseId: number | null;
  assignmentId: number | null;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationListResponse {
  page: number;
  pageSize: number;
  total: number;
  items: NotificationItem[];
}

export interface UnreadCountResponse {
  unreadCount: number;
}

export interface MarkAllNotificationsReadResponse {
  updatedCount: number;
}

