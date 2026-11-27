import type { GoParams, Role, View } from "../types";

export const HOME_ROUTES: Record<Role, string> = {
  student: "/student",
  lecturer: "/lecturer",
  admin: "/admin",
};

/**
 * Resolves a View key and optional parameters into a canonical URL path.
 */
export function resolveViewPath(v: View, param: GoParams = {}): string {
  switch (v) {
    case "s-quizzes": return "/student/quizzes";
    case "l-quizzes": return "/lecturer/quizzes";
    case "l-quiz-editor": return `/lecturer/assignments/${param.assignId || ""}/quiz`;
    case "s-home":
      return "/student";
    case "s-courses":
      return "/student/courses";
    case "s-course": {
      const cid = param.courseId || "c1";
      const q = param.tab ? `?tab=${param.tab}` : "";
      return `/student/courses/${cid}${q}`;
    }
    case "s-assign":
      return "/student/assignments";
    case "s-detail": {
      const aid = param.assignId || "a1";
      return `/student/assignments/${aid}`;
    }
    case "s-quiz": {
      const aid = param.assignId || "a2";
      return `/student/assignments/${aid}/quiz`;
    }
    case "s-grades":
      return "/student/grades";
    case "s-notifs":
      return "/notifications";
    case "l-home":
      return "/lecturer";
    case "l-courses":
      return "/lecturer/courses";
    case "l-course": {
      const cid = param.courseId || "c1";
      const q = param.tab ? `?tab=${param.tab}` : "";
      return `/lecturer/courses/${cid}${q}`;
    }
    case "l-grade": {
      const q = param.gradeSel ? `?assignId=${param.gradeSel}` : "";
      return `/lecturer/grading${q}`;
    }
    case "l-book":
      return "/lecturer/gradebook";
    case "a-import": return "/admin/import";
    case "a-home":
      return "/admin";
    case "a-users": {
      const q = param.userFilter && param.userFilter !== "Tất cả" ? `?filter=${encodeURIComponent(param.userFilter)}` : "";
      return `/admin/users${q}`;
    }
    case "a-perms":
      return "/admin/permissions";
    default:
      return "/student";
  }
}

/**
 * Maps a URL pathname back to the corresponding internal View key for titles and sidebar highlighting.
 */
export function pathnameToView(pathname: string): View {
  if (pathname === "/student/quizzes") return "s-quizzes";
  if (pathname === "/lecturer/quizzes") return "l-quizzes";
  if (/^\/lecturer\/assignments\/[^/]+\/quiz$/.test(pathname)) return "l-quiz-editor";
  if (pathname.startsWith("/student/courses/")) return "s-course";
  if (pathname === "/student/courses") return "s-courses";
  if (/^\/student\/assignments\/[^/]+\/quiz$/.test(pathname)) return "s-quiz";
  if (pathname.startsWith("/student/assignments/")) return "s-detail";
  if (pathname === "/student/assignments") return "s-assign";
  if (pathname === "/student/grades") return "s-grades";
  if (pathname === "/student" || pathname === "/student/") return "s-home";

  if (pathname.startsWith("/lecturer/courses/")) return "l-course";
  if (pathname === "/lecturer/courses") return "l-courses";
  if (pathname === "/lecturer/grading" || pathname.startsWith("/lecturer/grading/")) return "l-grade";
  if (pathname === "/lecturer/gradebook") return "l-book";
  if (pathname === "/lecturer" || pathname === "/lecturer/") return "l-home";

  if (pathname === "/admin/import") return "a-import";
  if (pathname === "/admin/users") return "a-users";
  if (pathname === "/admin/permissions") return "a-perms";
  if (pathname === "/admin" || pathname === "/admin/") return "a-home";

  if (pathname === "/notifications") return "s-notifs";

  return "s-home";
}

