import type { Course, Material } from "../types";
import type { CourseItem, MaterialItem } from "../services/types";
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
