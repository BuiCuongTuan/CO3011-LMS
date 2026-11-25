import { WeekChart } from "./ui";
import type { SubmissionWeek } from "../services/types";
export function SubmissionWeeks({ weeks }: { weeks: SubmissionWeek[] }) {
  if (!weeks.length) return <p>Chưa có dữ liệu lượt nộp.</p>;
  return <WeekChart weeks={weeks.map((w) => ({ l: w.weekStart.slice(8) + "/" + w.weekStart.slice(5, 7), s: w.weekStart, v: w.count }))}
    tipText={(w) => `Tuần từ ${w.s}: ${w.v} lượt nộp`}
    note={<>Tổng tất cả lần nộp của sinh viên đang thuộc môn, trong 6 tuần gần nhất theo giờ Việt Nam; có tính các lần nộp lại.</>} />;
}
