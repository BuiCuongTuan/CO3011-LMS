import type { Submission } from "../../types";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Icon } from "../../components/Icon";
import { Illo } from "../../components/art";
import { Avatar, Dropdown, StatCard, StatusChip } from "../../components/ui";
import { useApp } from "../../context/AppContext";
import { fmtScore, scoreClass, subCounts, subStatus } from "../../data/helpers";

const ME = "2211045";

export default function Grade() {
  const app = useApp();
  const [searchParams] = useSearchParams();
  const paramAssignId = searchParams.get("assignId");
  const { assignments, myCourses, gradeSel, go, updateAssignment, pushNotif, toast } = app;
  const myAssigns = useMemo(() => assignments.filter((a) => myCourses.includes(a.course)), [assignments, myCourses]);
  const activeGradeSel = paramAssignId || gradeSel;
  const selId = activeGradeSel && myAssigns.some((a) => a.id === activeGradeSel) ? activeGradeSel : myAssigns[0]?.id;
  const a = myAssigns.find((x) => x.id === selId) || myAssigns[0];
  const [selSub, setSelSub] = useState<string | null>(null);
  const [score, setScore] = useState("");
  const [feedback, setFeedback] = useState("");

  const cnt = a ? subCounts(a) : { done: 0, waiting: 0, graded: 0, total: 0 };
  const gradedScores: number[] = a ? a.subs.map((s) => s[4]).filter((v): v is number => v !== null && v !== undefined) : [];
  const avg = gradedScores.length ? Math.round((gradedScores.reduce((x, y) => x + y, 0) / gradedScores.length) * 10) / 10 : null;
  const sel = a && selSub ? a.subs.find((s) => s[1] === selSub) : null;

  useEffect(() => {
    setSelSub(null);
  }, [selId]);

  const selectSub = (s: Submission) => {
    setSelSub(s[1]);
    setScore(s[4] === null || s[4] === undefined ? "" : String(s[4]).replace(".", ","));
    setFeedback(s[1] === ME && a.mine && a.mine.feedback ? a.mine.feedback : "");
  };

  if (!a) {
    return (
      <div className="card pad empty-state">
        <Illo name="grade" />
        <b>Chưa có bài tập nào</b>
        <p>Tạo bài tập đầu tiên để bắt đầu nhận bài nộp của sinh viên.</p>
      </div>
    );
  }

  const save = () => {
    if (!sel) return;
    const v = Number(String(score).replace(",", "."));
    if (score === "" || Number.isNaN(v) || v < 0 || v > a.max) {
      toast("Điểm phải nằm trong khoảng 0–" + a.max + ".", "alert");
      return;
    }
    const subs: Submission[] = a.subs.map((s) => (s[1] === sel[1] ? [s[0], s[1], s[2], s[3], v] : s));
    const isMe = sel[1] === ME;
    updateAssignment(a.id, {
      subs,
      ...(isMe ? { mine: { ...a.mine, state: "graded", score: v, feedback: feedback.trim() || a.mine?.feedback } } : {}),
    });
    if (isMe) {
      pushNotif({
        icon: "checkCircle",
        title: "Đã có điểm: " + a.title,
        body: "Bạn đạt " + fmtScore(v) + "/" + a.max + (feedback.trim() ? " — “" + feedback.trim().slice(0, 60) + (feedback.trim().length > 60 ? "…”" : "”") : "."),
        view: "s-grades",
      });
    }
    toast("Đã lưu điểm <b>" + fmtScore(v) + "</b> cho " + sel[0] + ".", "checkCircle");
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h3>Chấm bài</h3>
          <p>Chấm bài tập của môn CO3011 · điểm lưu sẽ đồng bộ sang trang điểm của sinh viên.</p>
        </div>
        <Dropdown value={selId ?? ""} onChange={(id) => go("l-grade", { gradeSel: id })} options={myAssigns.map((x) => ({ v: x.id, t: x.title }))} />
      </div>
      <div className="chip-row">
        <span className={"chip " + (a.type === "quiz" ? "blue" : "green")}>
          <span className="dot" />
          {a.type === "quiz" ? "Trắc nghiệm · chấm tự động" : "Nộp file · chấm tay"}
        </span>
        <span className="chip"><span className="dot" />Hạn: {a.deadline}</span>
        <span className={"chip " + (a.allowLate ? "green" : "red")}>
          <span className="dot" />
          {a.allowLate ? "Cho phép nộp trễ" : "Không cho nộp trễ"}
        </span>
        <span className="chip"><span className="dot" />{cnt.done}/{cnt.total} đã nộp</span>
      </div>
      <div className="mini-row" style={{ marginBottom: 16 }}>
        <StatCard icon="fileUp" tone="blue" num={cnt.done + "/" + cnt.total} label="Đã nộp" delta="Trên tổng số sinh viên lớp" />
        <StatCard icon="clock" tone="amber" num={cnt.waiting} label="Chờ chấm" delta={cnt.waiting ? "Ưu tiên xử lý sớm" : "Không còn bài chờ"} />
        <StatCard icon="checkCircle" tone="green" num={cnt.graded} label="Đã chấm" delta="Điểm đã đồng bộ cho sinh viên" />
        <StatCard icon="chart" tone="" num={avg !== null ? fmtScore(avg) : "—"} label="Điểm trung bình" delta="Trên các bài đã chấm" />
      </div>
      <div id="grade-grid">
        <div className="card table-wrap">
          <table>
            <thead>
              <tr>
                <th>Sinh viên</th>
                <th>Thời gian nộp</th>
                <th>Trạng thái</th>
                <th>Điểm</th>
              </tr>
            </thead>
            <tbody>
              {a.subs.map((s) => {
                const st = subStatus(s);
                return (
                  <tr key={s[1]} className={selSub === s[1] ? "row-sel" : ""} onClick={() => selectSub(s)}>
                    <td data-l="Sinh viên" className="cell-main">
                      <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <Avatar name={s[0]} av={"av-" + ((s[1].charCodeAt(6) % 6) + 1)} size="sm" />
                        <b>{s[0]}</b>
                      </span>
                    </td>
                    <td data-l="Thời gian nộp">{s[2]}</td>
                    <td data-l="Trạng thái">
                      <StatusChip tone={st.tone}>{st.label}</StatusChip>
                    </td>
                    <td data-l="Điểm">
                      <span className={"score " + scoreClass(s[4])}>{fmtScore(s[4])}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="card pad" id="grade-panel">
          {!sel ? (
            <div className="empty">
              <Illo name="grade" />
              <b>Chọn một bài nộp để chấm</b>
              <p>Bấm vào dòng sinh viên ở bảng bên trái để nhập điểm và nhận xét. Bài trắc nghiệm được chấm tự động.</p>
            </div>
          ) : (
            <>
              <div className="who">
                <Avatar name={sel[0]} av={"av-" + ((sel[1].charCodeAt(6) % 6) + 1)} />
                <div>
                  <b>{sel[0]}</b>
                  <span>MSSV {sel[1]} · Nộp lúc {sel[2]}</span>
                </div>
                <StatusChip tone={subStatus(sel).tone}>{subStatus(sel).label}</StatusChip>
              </div>
              {sel[3] === "none" ? (
                <div className="note-box">
                  <Icon name="alert" size={17} />
                  <span>
                    Sinh viên chưa nộp bài này. {a.allowLate ? "Bài tập cho phép nộp trễ — sinh viên vẫn có thể nộp sau hạn." : "Bài tập không cho nộp trễ — nếu sinh viên nộp bổ sung, thầy cần mở lại bài tập."}
                  </span>
                </div>
              ) : (
                <>
                  {a.type === "quiz" ? (
                    <div className="file-row">
                      <div className="file-ic"><Icon name="zap" size={20} /></div>
                      <div className="grow">
                        <h5>Bài trắc nghiệm — chấm tự động</h5>
                        <div className="sub">Hệ thống đã chấm ngay khi sinh viên nộp bài</div>
                      </div>
                    </div>
                  ) : (
                    <div
                      className="file-row"
                      role="button"
                      tabIndex={0}
                      onClick={() => toast("<b>Đã tải xuống</b> bài nộp của " + sel[0] + " (BaiNop_" + sel[1] + ".pdf).", "download")}
                      onKeyDown={(e) => e.key === "Enter" && toast("<b>Đã tải xuống</b> bài nộp của " + sel[0] + ".", "download")}
                    >
                      <div className="file-ic"><Icon name="filePdf" size={20} /></div>
                      <div className="grow">
                        <h5>BaiNop_{sel[1]}.pdf</h5>
                        <div className="sub">Bấm để tải xuống xem bài nộp</div>
                      </div>
                      <Icon name="download" size={18} />
                    </div>
                  )}
                  <div className="criteria">
                    <b>Tiêu chí chấm</b>
                    <p>{a.criteria}</p>
                  </div>
                  <div className="field">
                    <label>Điểm (tối đa {a.max})</label>
                    <input
                      value={score}
                      disabled={a.type === "quiz"}
                      onChange={(e) => setScore(e.target.value)}
                      inputMode="decimal"
                      placeholder={a.type === "quiz" ? "Điểm tự động" : "VD: 8,5"}
                    />
                    {a.type === "quiz" && <span style={{ fontSize: 12.5, color: "var(--muted)" }}>Bài trắc nghiệm chấm tự động — không sửa điểm thủ công.</span>}
                  </div>
                  <div className="field">
                    <label>Nhận xét / phản hồi</label>
                    <textarea rows={4} value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="Nhận xét chi tiết cho sinh viên…" />
                  </div>
                  {a.type !== "quiz" && (
                    <button className="btn" style={{ width: "100%" }} onClick={save}>
                      <Icon name="check" size={16} /> Lưu điểm &amp; phản hồi
                    </button>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
