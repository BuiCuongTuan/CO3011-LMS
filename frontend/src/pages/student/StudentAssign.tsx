import { AssignRowStudent } from "../../components/cards";
import { useApp } from "../../context/AppContext";
import { parseDeadline } from "../../data/helpers";

const GROUPS = [
  ["todo", "Chưa nộp", "", "Ưu tiên bài hạn gần nhất — vòng tròn trên thẻ cho biết thời gian còn lại"],
  ["submitted", "Đã nộp · chờ chấm", "amber", "Đã ghi nhận — đang chờ giảng viên chấm và phản hồi"],
  ["graded", "Đã có điểm", "green", "Xem điểm và nhận xét chi tiết ở mục Điểm & phản hồi"],
];

export default function StudentAssign() {
  const { assignments } = useApp();
  const sorted = assignments.slice().sort((x, y) => (parseDeadline(x.deadline)?.getTime() ?? 0) - (parseDeadline(y.deadline)?.getTime() ?? 0));
  return (
    <>
      <div className="page-head">
        <div>
          <h3>Bài tập của tôi</h3>
          <p>Toàn bộ bài tập ở các môn đang học, kèm trạng thái nộp bài và thời gian còn lại của bạn.</p>
        </div>
      </div>
      {GROUPS.map(([state, label, tone, sub]) => {
        const items = sorted.filter((a) => a.mine.state === state);
        if (!items.length) return null;
        return (
          <div key={state}>
            <div className="group-head">
              <span className={"g-count " + tone}>{String(items.length).padStart(2, "0")}</span>
              <span>
                <span className="g-label">{label}</span>
                <span className="g-sub">{sub}</span>
              </span>
            </div>
            {items.map((a, i) => (
              <AssignRowStudent key={a.id} assign={a} showCourse idx={i} />
            ))}
          </div>
        );
      })}
    </>
  );
}
