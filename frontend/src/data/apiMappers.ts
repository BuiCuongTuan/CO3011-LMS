import type { Assignment, Course, Material, Notification } from "../types";
import type { AssignmentItem, CourseItem, MaterialItem, NotificationItem } from "../services/types";
import { COURSE_ART } from "./artData";

const ART_KEYS = Object.keys(COURSE_ART);

/** Backend không lưu ảnh môn học: chọn ảnh "ngẫu nhiên" nhưng ổn định theo id (không đổi mỗi lần render). */
function pick(id: string, salt: number): number {
  let h = salt;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

export function toCourse(c: CourseItem): Course {
  return {
    id: c.id,
    art: ART_KEYS[pick(c.id, 7) % ART_KEYS.length],
    code: c.code,
    name: c.name,
    lecturer: c.lecturer?.name ?? "Chưa phân công",
    students: c.studentCount ?? 0,
    banner: "cb-" + ((pick(c.id, 13) % 4) + 1),
    icon: "layers",
    desc: c.description || "Chưa có mô tả cho môn học này.",
    semester: c.semester,
  };
}

const fmtSize = (b: number) => (b / (1024 * 1024)).toFixed(1).replace(".", ",") + " MB";
const fmtDay = (iso: string) => {
  const d = new Date(iso);
  return [d.getDate(), d.getMonth() + 1, d.getFullYear()].map((n) => String(n).padStart(2, "0")).join("/");
};

export function toMaterial(m: MaterialItem): Material {
  return {
    id: m.id,
    fileId: m.fileId,
    fileName: m.file?.originalName,
    t: m.title,
    chapter: m.chapter || undefined,
    kind: m.kind,
    size: m.file ? fmtSize(m.file.sizeBytes) : "—",
    date: fmtDay(m.createdAt),
  };
}

function formatDateTime(iso: string): string {
  const d = new Date(iso);

  if (Number.isNaN(d.getTime())) {
    return "—";
  }

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/` +
    `${d.getFullYear()}, ` +
    `${pad(d.getHours())}:${pad(d.getMinutes())}`
  );
}

function formatNotificationTime(iso: string, nowMs = Date.now()): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";

  const diffMs = nowMs - d.getTime();
  if (diffMs < 0) return formatDateTime(iso);

  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "Vừa xong";
  if (minutes < 60) return `${minutes} phút trước`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} giờ trước`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} ngày trước`;

  return formatDateTime(iso);
}

export function toAssignment(item: AssignmentItem): Assignment {
  const data = item as AssignmentItem & {
    mySubmissionStatus?: string | null;
    publishedAt?: string | null;
  };

  const submissionStatus = data.mySubmissionStatus;

  const mineState =
    submissionStatus === "GRADED"
      ? "graded"
      : submissionStatus === "SUBMITTED"
        ? "submitted"
        : "todo";

  return {
    id: item.id,
    course: item.courseId,
    title: item.title,
    type: item.type === "QUIZ" ? "quiz" : "file",
    desc: item.description ?? "",
    deadline: formatDateTime(item.deadlineAt),
    deadlineAt: item.deadlineAt,
    publishedAt: item.publishedAt ?? null,
    isPublished: item.isPublished ?? !!item.publishedAt,
    attachments: item.attachments ?? [],
    published: data.publishedAt !== undefined ? !!data.publishedAt : item.isPublished,
    max: item.maxScore,
    allowLate: item.allowLate,
    duration: item.durationMinutes ?? 15,

    mine: {
      state: mineState,
    },

    submissionCounts: item.submissionCount ? {
      total: item.submissionCount.total,
      done: item.submissionCount.submitted,
      graded: item.submissionCount.graded,
      waiting: item.submissionCount.submitted - item.submissionCount.graded,
      late: item.submissionCount.late ?? 0,
    } : undefined,
    subs: [],

    // Câu hỏi QUIZ thuộc module A8b
    questions: [],
  };
}

export function toNotification(item: NotificationItem): Notification {
  const isGraded = item.type === "SUBMISSION_GRADED";
  const isPublished = item.type === "ASSIGNMENT_PUBLISHED";

  return {
    id: item.id,
    icon: isGraded ? "star" : isPublished ? "clipboard" : "bell",
    title: item.title,
    body: item.message,
    time: formatNotificationTime(item.createdAt),
    unread: !item.isRead,
    view: isGraded ? "s-grades" : isPublished ? "s-detail" : "s-notifs",
    course: item.courseId != null ? String(item.courseId) : undefined,
    assign: item.assignmentId != null ? String(item.assignmentId) : undefined,
    tab: item.courseId != null ? "assigns" : undefined,
  };
}
