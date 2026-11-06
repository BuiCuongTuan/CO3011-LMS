import type { QuizSubmission } from "../../services/types";

export const quizScore = (score: number | null) => score === null ? "—" : new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 2 }).format(score);
export const quizDate = (value: string) => new Date(value).toLocaleString("vi-VN");

export function QuizHistory({ items }: { items: QuizSubmission[] }) {
  return <section className="card quiz-panel" aria-label="Lịch sử làm bài">
    <h3>Lịch sử làm bài</h3>
    {!items.length ? <p>Bạn chưa nộp bài trắc nghiệm này.</p> : <div className="quiz-table-wrap"><table className="quiz-table">
      <thead><tr><th>Lần nộp</th><th>Thời điểm nộp</th><th>Trạng thái</th><th>Điểm</th><th>Phản hồi</th></tr></thead>
      <tbody>{items.map((item) => <tr key={item.id}>
        <td data-l="Lần nộp">{item.attemptNo}</td><td data-l="Thời điểm nộp">{quizDate(item.submittedAt)}</td>
        <td data-l="Trạng thái">{item.isLate ? "Nộp trễ" : "Đúng hạn"} · {item.status === "GRADED" ? "Đã chấm" : "Đã nộp"}</td>
        <td data-l="Điểm">{quizScore(item.score)}</td><td data-l="Phản hồi">{item.feedback || "—"}</td>
      </tr>)}</tbody>
    </table></div>}
  </section>;
}
