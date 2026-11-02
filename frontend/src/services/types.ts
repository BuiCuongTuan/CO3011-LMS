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
  id: string;
  email: string;
  name: string;
  code: string;
  role: UserRole;
  status: AccountStatus;
  avatarUrl?: string;
}

export interface VerifyOtpResponse {
  message: string;
  user: AuthUser;
  token?: string; // Token cấp phát dự phòng nếu không dùng httpOnly cookie
}

export interface CurrentUserResponse {
  user: AuthUser;
}

// -------------------------------------------------------------
// 3. Users (A6)
// -------------------------------------------------------------
export interface UserQueryFilter {
  role?: UserRole | "ALL";
  status?: AccountStatus | "ALL";
  search?: string;
  page?: number;
  limit?: number;
}

export interface UserItem {
  id: string;
  email: string;
  name: string;
  code: string;
  role: UserRole;
  status: AccountStatus;
  createdAt: string;
  lastLoginAt?: string;
}

export interface UsersListResponse {
  users: UserItem[];
  total: number;
  page: number;
  limit: number;
}

export interface CreateUserPayload {
  email: string;
  name: string;
  code: string;
  role: UserRole;
}

export interface UpdateUserPayload {
  name?: string;
  status?: AccountStatus;
  role?: UserRole;
}

export interface ImportUsersResponse {
  message: string;
  importedCount: number;
  errors?: Array<{ row: number; email: string; message: string }>;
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

export interface AddCourseMemberPayload {
  userEmail: string;
  role: "LECTURER" | "STUDENT";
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
  kind: MaterialKind;
  linkUrl?: string;
  fileId?: string;
  file?: FileMetadata;
  createdAt: string;
}

export interface CreateMaterialPayload {
  title: string;
  kind: MaterialKind;
  linkUrl?: string;
  file?: File;
}

export interface UpdateMaterialPayload {
  title?: string;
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
  attachments?: FileMetadata[];
  submissionCount?: {
    total: number;
    submitted: number;
    graded: number;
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
  id: number;
  courseId: number;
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
  studentId: string;
  studentName: string;
  studentCode: string;
  status: "submitted" | "late" | "missing" | "graded";
  submittedAt?: string;
  score?: number | null;
}

export interface GradebookItem {
  studentId: string;
  studentName: string;
  studentCode: string;
  scores: Record<string, number | null>; // assignmentId -> score
  totalAverage?: number;
}

// -------------------------------------------------------------
// 9. Notifications (A11)
// -------------------------------------------------------------
export interface NotificationItem {
  id: string;
  title: string;
  content: string;
  type: "ASSIGNMENT_PUBLISHED" | "SUBMISSION_GRADED" | "SYSTEM" | string;
  isRead: boolean;
  createdAt: string;
  courseId?: string;
  assignmentId?: string;
}

export interface UnreadCountResponse {
  count: number;
}

