// Helpers ported from the original app (deadline math, score formatting, avatar colors).
import { COURSES } from "./mockData";
import type { Assignment, Course, RemainingInfo, RemainingLevel, Role, Submission, SubCounts, SubStatus } from "../types";

export function esc(s: unknown): string {
  return String(s == null ? "" : s);
}

export function initials(name: string): string {
  const parts = String(name || "").trim().split(/\s+/);
  if (!parts.length || !parts[0]) return "?";
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

export function avFor(name: string): string {
  let h = 0;
  for (const ch of String(name || "")) h += ch.charCodeAt(0);
  return "av-" + (h % 6 + 1);
}

export function fmtScore(v: number | null | undefined): string {
  return v === null || v === undefined ? "—" : Number(v).toFixed(1).replace(".", ",");
}

export function scoreClass(v: number | null | undefined): string {
  if (v === null || v === undefined) return "";
  return v >= 8 ? "good" : v >= 5 ? "mid" : "low";
}

export function courseById(id: string | undefined, courses: Course[] = COURSES): Course {
  return courses.find((c) => c.id === id) || COURSES[0];
}

export function parseDeadline(s: string): Date | null {
  const m = String(s || "").match(/(\d{1,2})\/(\d{1,2})\/(\d{4})(?:,\s*(\d{1,2}):(\d{2}))?/);
  return m ? new Date(+m[3], +m[2] - 1, +m[1], +(m[4] || 23), +(m[5] || 59), 0) : null;
}

let _cdBase: number | null = null;
let _cdStart = 0;
export function demoNow(): Date {
  const real = new Date();
  if (real.getFullYear() === 2026 && real.getMonth() === 9) return real;
  if (!_cdBase) {
    _cdBase = new Date(2026, 9, 19, 16, 45, 0).getTime();
    _cdStart = Date.now();
  }
  return new Date(_cdBase + (Date.now() - _cdStart));
}

// level: done | critical (<1 day / overdue) | urgent (<3 days) | ok
export function remainingInfo(a: Assignment, now: Date = demoNow()): RemainingInfo {
  if (a.mine && a.mine.state === "graded")
    return { level: "done" as RemainingLevel, label: "Đã có điểm " + fmtScore(a.mine.score) + "/" + a.max, ms: Infinity };
  if (a.mine && a.mine.state === "submitted")
    return { level: "done" as RemainingLevel, label: "Đã nộp · chờ chấm", ms: Infinity };
  const dl = parseDeadline(a.deadline);
  if (!dl) return { level: "ok" as RemainingLevel, label: "", ms: Infinity };
  const ms = dl.getTime() - now.getTime();
  if (ms < 0) return { level: "critical" as RemainingLevel, label: "Đã quá hạn", ms };
  const days = Math.floor(ms / 864e5);
  const hrs = Math.floor((ms % 864e5) / 36e5);
  const mins = Math.floor((ms % 36e5) / 6e4);
  const label =
    days >= 1
      ? "còn " + days + " ngày " + hrs + " giờ"
      : hrs >= 1
        ? "còn " + hrs + " giờ " + mins + " phút"
        : "còn " + Math.max(mins, 1) + " phút";
  return { level: (ms < 864e5 ? "critical" : ms < 3 * 864e5 ? "urgent" : "ok") as RemainingLevel, label, ms };
}

export function countdownLabel(a: Assignment, now: Date = demoNow()): string {
  const dl = parseDeadline(a.deadline);
  if (!dl) return "";
  const ms = dl.getTime() - now.getTime();
  if (ms < 0) return "Đã quá hạn";
  const d = Math.floor(ms / 864e5);
  const h = Math.floor((ms % 864e5) / 36e5);
  const mn = Math.floor((ms % 36e5) / 6e4);
  return d >= 1 ? "Còn " + d + " ngày " + h + " giờ" : h >= 1 ? "Còn " + h + " giờ " + mn + " phút" : "Còn " + Math.max(mn, 1) + " phút";
}

export function tileTone(a: Assignment, now?: Date): string {
  const lv = remainingInfo(a, now).level;
  return lv === "done" ? " t-done" : lv === "critical" ? " t-late" : lv === "urgent" ? " t-soon" : "";
}

export function subCounts(a: Assignment): SubCounts {
  if (a.submissionCounts) return a.submissionCounts;
  const total = a.subs.length;
  const done = a.subs.filter((s) => s[3] !== "none").length;
  const late = a.subs.filter((s) => s[3] === "late").length;
  const graded = a.subs.filter((s) => s[4] !== null && s[4] !== undefined).length;
  const waiting = done - graded;
  return { total, done, late, graded, waiting };
}

// Status chip for a lecturer-side submission row [name, mssv, time, status, score].
export function subStatus(s: Submission): SubStatus {
  if (s[3] === "none") return { tone: "red", label: "Chưa nộp" };
  if (s[4] !== null && s[4] !== undefined) return { tone: "green", label: "Đã chấm" };
  if (s[3] === "late") return { tone: "amber", label: "Nộp trễ" };
  return { tone: "green", label: "Đã nộp" };
}

export const ROLE_NAMES: Record<Role, string> = { student: "Sinh viên", lecturer: "Giảng viên", admin: "Quản trị viên" };
export const MY_COURSES: string[] = ["c1"]; // courses taught by the logged-in lecturer persona
