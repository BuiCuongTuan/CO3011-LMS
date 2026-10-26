import type { View } from "../types";
import { Icon } from "./Icon";
import { useApp } from "../context/AppContext";
import { subCounts } from "../data/helpers";

// "Hành trình học kỳ" — the signature semester-timeline banner that replaces
// a generic hero on all three role dashboards. Nodes are clickable.
export function Journey() {
  const { role, go, assignments, users, myCourses } = useApp();
  let pill: string;
  let title: string;
  let sub: string;
  let cta: [string, View];
  let nodes: { d: string; t: string; s: string; st: string; ic: string; go: View; aid?: string }[];

  if (role === "lecturer") {
    const myAssigns = assignments.filter((a) => myCourses.includes(a.course));
    const waiting = myAssigns.reduce((n, a) => n + subCounts(a).waiting, 0);
    pill = "HÀNH TRÌNH HỌC KỲ · CO3011";
    title = "Từ buổi học đầu tiên tới bảng điểm cuối kỳ";
    sub = "Các mốc của môn Quản lý dự án phần mềm — bấm vào từng mốc để tới thẳng trang chấm bài.";
    cta = ["Vào trang chấm bài", "l-grade"];
    nodes = [
      { d: "08/10", t: "Đăng tài liệu Chương 1–3", s: "5 tài liệu · đủ cho cả lớp", st: "done", ic: "check", go: "l-courses" },
      { d: "17/10", t: "Hạn nộp Milestone 1", s: "6/8 sinh viên đã nộp", st: "done", ic: "check", go: "l-grade", aid: "a1" },
      { d: "18/10", t: "1 bài nộp trễ", s: "Phạm Thu Hiền · vẫn chờ chấm", st: "late", ic: "alert", go: "l-grade", aid: "a1" },
      { d: "Hôm nay", t: "Chấm bài & phản hồi", s: waiting + " bài đang chờ thầy chấm", st: "now", ic: "zap", go: "l-grade" },
      { d: "22/10", t: "Quiz Chương 3 diễn ra", s: "5 câu · chấm tự động", st: "next", ic: "clock", go: "l-grade", aid: "a2" },
      { d: "26/10", t: "Hạn nộp Milestone 2", s: "Chưa có bài nộp nào", st: "next", ic: "clock", go: "l-grade", aid: "a3" },
    ];
  } else if (role === "admin") {
    const active = users.filter((u) => u.active).length;
    pill = "HÀNH TRÌNH HỌC KỲ · HỆ THỐNG";
    title = "Vận hành êm từ đầu kỳ tới lúc khóa sổ điểm";
    sub = "Các mốc quản trị của học kỳ 2026.1 — tài khoản, phân quyền và dữ liệu lớp học luôn sẵn sàng cho giảng viên và sinh viên.";
    cta = ["Quản lý tài khoản", "a-users"];
    nodes = [
      { d: "05/10", t: "Mở học kỳ 2026.1", s: "Đồng bộ dữ liệu trường", st: "done", ic: "check", go: "a-home" },
      { d: "08/10", t: "Cấp tài khoản giảng viên", s: "3 giảng viên mới", st: "done", ic: "check", go: "a-users" },
      { d: "Hôm nay", t: "Hệ thống ổn định", s: active + "/" + users.length + " tài khoản đang hoạt động", st: "now", ic: "zap", go: "a-home" },
      { d: "26/10", t: "Hạn nộp Milestone 2", s: "CO3011 · theo dõi lượt nộp", st: "next", ic: "clock", go: "a-home" },
      { d: "09/11", t: "Kiểm tra tiến độ", s: "Báo cáo giữa kỳ cho khoa", st: "next", ic: "clock", go: "a-perms" },
      { d: "07/12", t: "Demo cuối kỳ & khóa sổ", s: "Khóa quyền sửa điểm", st: "next", ic: "clock", go: "a-perms" },
    ];
  } else {
    pill = "HÀNH TRÌNH HỌC KỲ · CO3011";
    title = "Học kỳ này, mình đi tới đâu rồi?";
    sub = "Nhìn lại các mốc đã qua của môn Quản lý dự án phần mềm và việc cần làm tiếp theo — bấm vào từng mốc để tới thẳng bài tập.";
    cta = ["Xem bài tập của môn", "s-assign"];
    nodes = [
      { d: "17/10", t: "Nộp Milestone 1", s: "Đúng hạn · đã có điểm 8,5", st: "done", ic: "check", go: "s-detail", aid: "a1" },
      { d: "19/10", t: "Nộp bài tập lớn AVL", s: "Đúng hạn · đang chờ chấm", st: "done", ic: "check", go: "s-detail", aid: "a4" },
      { d: "Hôm nay", t: "Ôn Quiz Chương 3", s: "5 câu · hạn chót 22/10", st: "now", ic: "zap", go: "s-detail", aid: "a2" },
      { d: "21/10", t: "Bài tập Chương 2 — Thống kê", s: "Chưa nộp · không nộp trễ", st: "next", ic: "clock", go: "s-detail", aid: "a7" },
      { d: "24/10", t: "Lab 3 — Semaphore", s: "Chưa nộp · được nộp trễ", st: "next", ic: "clock", go: "s-detail", aid: "a6" },
      { d: "26/10", t: "Nộp Milestone 2", s: "Mốc lớn nhất của học kỳ", st: "next", ic: "clock", go: "s-detail", aid: "a3" },
    ];
  }

  return (
    <div className="journey">
      <span className="sheen" />
      <span className="spark" style={{ width: 40, height: 40, right: "15%", top: 20 }} />
      <span className="spark" style={{ width: 24, height: 24, right: "6%", top: 92 }} />
      <span className="bk-word" aria-hidden="true">BK</span>
      <span className="hero-pill">{pill}</span>
      <h3>{title}</h3>
      <p className="journey-sub">{sub}</p>
      <div className="journey-track">
        {nodes.map((n, i) => (
          <button type="button" key={i} className={"jnode " + n.st}
            onClick={() => go(n.go, n.aid ? { gradeSel: n.aid, assignId: n.aid } : {})}>
            <span className="jdot"><Icon name={n.ic} size={n.st === "now" ? 24 : 20} /></span>
            <span className="jmeta">
              <span className="jdate">{n.d}</span>
              <b>{n.t}</b>
              <span className="jstat">{n.s}</span>
            </span>
          </button>
        ))}
      </div>
      <button className="btn-dark" onClick={() => go(cta[1])}>
        {cta[0]}
        <span className="arr"><Icon name="arrowR" size={15} /></span>
      </button>
    </div>
  );
}
