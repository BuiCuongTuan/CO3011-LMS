import type { ReactNode } from "react";

/** App roles. `Role` is the internal key; the Vietnamese labels live in ROLE_NAMES. */
export type Role = "student" | "lecturer" | "admin";

/** Top-level screen: the login flow vs. the authenticated app shell. */
export type Screen = "login" | "app";

/** Every view key routed by App (state/context navigation, no router). */
export type View =
  | "s-home"
  | "s-courses"
  | "s-course"
  | "s-assign"
  | "s-detail"
  | "s-quiz"
  | "s-quizzes"
  | "s-grades"
  | "s-notifs"
  | "l-home"
  | "l-courses"
  | "l-course"
  | "l-grade"
  | "l-book"
  | "l-quizzes"
  | "l-quiz-editor"
  | "a-import"
  | "a-home"
  | "a-users"
  | "a-perms";

/** Course-detail tab keys (student: overview/materials/assigns/grades; lecturer adds roster). */
export type CourseTab = "overview" | "materials" | "assigns" | "grades" | "roster";

/** The signed-in persona for the current role (from PEOPLE in mockData). */
export interface Person {
  name: string;
  id: string;
  email: string;
  av: string;
  code: string;
  codeLabel: string;
  unit: string;
  cls?: string;
}

export type PeopleByRole = Record<Role, Person>;

export interface Course {
  id: string;
  art: string;
  code: string;
  name: string;
  lecturer: string;
  students: number;
  banner: string;
  icon: string;
  desc: string;
  semester?: string;
}

export type MaterialKind = "slide" | "pdf" | "video" | "link" | "doc";

export interface Material {
  id?: string; // id tài liệu trên backend
  fileId?: string; // dùng để tải file
  fileName?: string; // tên file gốc, dùng khi tải về
  chapter?: string; // nhóm/chương
  t: string;
  kind: MaterialKind;
  size: string;
  date: string;
}

export type MaterialsByCourse = Record<string, Material[]>;

export interface QuizQuestion {
  q: string;
  opts: string[];
  a: number;
}

export type AssignmentType = "file" | "quiz";

export type MineState = "todo" | "submitted" | "graded";

/** The current (student persona's) submission for an assignment. Only `state` is always present. */
export interface MySubmission {
  state: MineState;
  when?: string;
  late?: boolean;
  file?: string;
  score?: number;
  feedback?: string;
}

export type SubmissionStatus = "ontime" | "late" | "none";

/**
 * A lecturer-side submission row, stored as a tuple in the mock data:
 * [student name, student code, submitted time ("—" when none), status, score (null when ungraded)].
 */
export type Submission = [name: string, code: string, when: string, status: SubmissionStatus, score: number | null];

export interface Assignment {
  id: string;
  course: string;
  title: string;
  type: AssignmentType;
  desc: string;
  deadline: string;
  deadlineAt?: string;
  publishedAt?: string | null;
  isPublished?: boolean;
  attachments?: import('./services/types').FileMetadata[];
  max: number;
  allowLate: boolean;
  criteria?: string;
  duration?: number;
  questions?: QuizQuestion[];
  mine: MySubmission;
  subs: Submission[];
  submissionCounts?: SubCounts;
  /** false = bài nháp (chưa công bố cho sinh viên). */
  published?: boolean;
  /** Attached by list pages so rows can show the course without another lookup. */
  courseRef?: Course;
}

export interface Notification {
  id: number;
  icon: string;
  title: string;
  body: string;
  time: string;
  unread: boolean;
  view: View;
  course?: string;
  assign?: string;
  tab?: CourseTab;
}

/** Fields a caller supplies to pushNotif; id/time/unread are filled in by the context. */
export type NewNotification = Omit<Notification, "id" | "time" | "unread"> & {
  time?: string;
  unread?: boolean;
};

/** An account row on the admin users screen (role here is the Vietnamese label). */
export interface AdminUser {
  name: string;
  email: string;
  role: string;
  code: string;
  active: boolean;
  av: string;
  last: string;
}

export interface Toast {
  id: number;
  html: string;
  icon: string;
}

/** The modal rendered by AppContext. `body`/`footer` are React elements built by callers. */
export interface Modal {
  icon?: string;
  title: string;
  desc?: string;
  body?: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
}

export interface ConfirmOptions {
  title: string;
  desc?: string;
  body?: ReactNode;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm?: () => void;
}

/** Parameters accepted by go(): only the listed keys change; the rest keep their value. */
export interface GoParams {
  courseId?: string | null;
  assignId?: string | null;
  tab?: CourseTab;
  gradeSel?: string | null;
  userFilter?: string;
}

/** A patch for updateAssignment / updateMine (partial assignment / partial my-submission). */
export type AssignmentPatch = Partial<Omit<Assignment, "mine">> & { mine?: Partial<MySubmission> };

export interface AppContextValue {
  isAuthenticated: boolean;
  screen: Screen;
  role: Role;
  lastRole: Role;
  view: View;
  courseId: string | null;
  assignId: string | null;
  courseTab: CourseTab;
  gradeSel: string | null;
  userFilter: string;
  setUserFilter: (v: string) => void;
  courses: Course[];
  assignments: Assignment[];
  notifs: Notification[];
  unreadNotifCount: number;
  notifTotal: number;
  notifsLoading: boolean;
  notifError: string;
  coursesLoading: boolean;
  coursesError: string;
  users: AdminUser[];
  materials: MaterialsByCourse;
  setMaterials: React.Dispatch<React.SetStateAction<MaterialsByCourse>>;
  reloadCourses: () => Promise<void>;
  reloadMaterials: (courseId: string) => Promise<void>;
  reloadNotifications: (opts?: { page?: number; pageSize?: number; append?: boolean; silent?: boolean }) => Promise<void>;
  myCourses: string[];
  setMyCourses: React.Dispatch<React.SetStateAction<string[]>>;
  setCourses: React.Dispatch<React.SetStateAction<Course[]>>;
  setAssignments: React.Dispatch<React.SetStateAction<Assignment[]>>;
  setNotifs: React.Dispatch<React.SetStateAction<Notification[]>>;
  setUsers: React.Dispatch<React.SetStateAction<AdminUser[]>>;
  go: (v: View, param?: GoParams) => void;
  enterApp: (user: import('./services/types').AuthUser) => void;
  logout: () => void;
  toast: (html: string, icon?: string) => void;
  openModal: (m: Modal) => void;
  closeModal: () => void;
  openConfirm: (opts: ConfirmOptions) => void;
  settingsOpen: boolean;
  setSettingsOpen: (v: boolean) => void;
  pushNotif: (n: NewNotification) => void;
  markNotifRead: (id: number) => void;
  markAllNotifsRead: () => void;
  updateAssignment: (id: string, patch: Partial<Assignment>) => void;
  updateMine: (id: string, minePatch: Partial<MySubmission>) => void;
  people: Person;
}

/** Deadline urgency used by countdown / tile helpers. */
export type RemainingLevel = "done" | "critical" | "urgent" | "ok";

export interface RemainingInfo {
  level: RemainingLevel;
  label: string;
  ms: number;
}

export interface SubCounts {
  total: number;
  done: number;
  late: number;
  graded: number;
  waiting: number;
}

export interface SubStatus {
  tone: string;
  label: string;
}

/** Donut chart slice. */
export interface DonutCategory {
  label: string;
  n: number;
  color: string;
  range?: string;
}

/** Weekly bar chart column. */
export interface WeekColumn {
  v: number;
  l: string;
  s?: string;
  low?: boolean;
}

/** A dropdown option (value kept as string after normalisation in the component). */
export interface DropdownOption {
  v: string;
  t: string;
}

/** A course-detail side-nav item. */
export interface CourseNavItem {
  k: CourseTab;
  icon: string;
  label: string;
  n?: number | null;
}
