import type { Submission } from "../../types";

interface QuizSession {
  idx: number;
  answers: Record<number, number>;
  left: number;
  total: number;
  done: boolean;
  result: { correct: number; score: number } | null;
}

import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { Icon } from "../../components/Icon";
import { Illo, Trophy } from "../../components/art";
import { useApp } from "../../context/AppContext";
import { demoNow, fmtScore, scoreClass } from "../../data/helpers";

function fmtWhen(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return p(d.getDate()) + "/" + p(d.getMonth() + 1) + "/" + d.getFullYear() + ", " + p(d.getHours()) + ":" + p(d.getMinutes());
}

// Dot confetti (matches the original: round dots only, BK palette).
function launchConfetti() {
  const colors = ["#0a6ac6", "#7cc0f5", "#003da5", "#38bdf8", "#f59e0b", "#34d399"];
  for (let i = 0; i < 42; i++) {
    const el = document.createElement("span");
    el.className = "confetti-piece";
    const size = 5 + Math.random() * 7;
    el.style.cssText =
      "left:" + Math.random() * 100 + "vw;top:-4vh;width:" + size + "px;height:" + size + "px;background:" +
      colors[i % colors.length] + ";opacity:.95";
    document.body.appendChild(el);
    const drift = (Math.random() - 0.5) * 220;
    const dur = 2200 + Math.random() * 1600;
    el.animate(
      [
        { transform: "translate(0,0) rotate(0deg)", opacity: 1 },
        { transform: "translate(" + drift + "px,108vh) rotate(" + (Math.random() * 540 - 270) + "deg)", opacity: 0.9 },
      ],
      { duration: dur, easing: "cubic-bezier(.2,.7,.3,1)" }
    ).onfinish = () => el.remove();
  }
}

export default function Quiz() {
  const app = useApp();
  const { assignId: paramAssignId } = useParams<{ assignId: string }>();
  const { assignments, assignId, go, openModal, closeModal, updateMine, updateAssignment, pushNotif, toast } = app;
  const activeAssignId = paramAssignId || assignId;
  const a = assignments.find((x) => x.id === activeAssignId) || assignments.find((x) => x.type === "quiz");
  const [session, setSession] = useState<QuizSession | null>(null);
  const finishRef = useRef<(() => void) | null>(null);

  // (Re)start a fresh session whenever a new quiz is opened.
  useEffect(() => {
    if (!a) return;
    setSession({ idx: 0, answers: {}, left: (a.duration ?? 15) * 60, total: (a.duration ?? 15) * 60, done: false, result: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [a?.id]);

  const finish = () => {
    setSession((s) => {
      if (!s || s.done || !a) return s;
      const qs = a.questions ?? [];
      const correct = qs.reduce((n, q, i) => n + (s.answers[i] === q.a ? 1 : 0), 0);
      const score = Math.round((correct / qs.length) * a.max * 10) / 10;
      const when = fmtWhen(demoNow());
      updateMine(a.id, {
        state: "graded",
        when,
        late: false,
        score,
        feedback: "Hệ thống chấm tự động: đúng " + correct + "/" + qs.length + " câu.",
      });
      updateAssignment(a.id, {
        subs: a.subs.map((x) => (x[1] === "2211045" ? [x[0], x[1], when.slice(0, 11) + when.slice(13), "ontime", score] as Submission : x)),
      });
      pushNotif({
        icon: "star",
        title: "Có điểm mới: " + a.title,
        body: "Bạn đạt " + fmtScore(score) + "/" + a.max + " (chấm tự động).",
        view: "s-grades",
        course: a.course,
        assign: a.id,
      });
      toast("<b>Chấm tự động hoàn tất</b> — điểm của bạn: " + fmtScore(score) + "/" + a.max, "zap");
      const ratio = a.max ? score / a.max : 0;
      if (ratio >= 0.8) setTimeout(launchConfetti, 150);
      return { ...s, done: true, result: { correct, score } };
    });
  };
  finishRef.current = finish;

  // Countdown timer.
  useEffect(() => {
    if (!session || session.done) return;
    const t = setInterval(() => {
      setSession((s) => {
        if (!s || s.done) return s;
        const left = s.left - 1;
        if (left <= 0) {
          setTimeout(() => finishRef.current && finishRef.current(), 0);
          return { ...s, left: 0 };
        }
        return { ...s, left };
      });
    }, 1000);
    return () => clearInterval(t);
  }, [session?.done, a?.id]);

  if (!a || !session) return null;
  const qz = session;

  /* ---------- Result screen ---------- */
  if (qz.done && qz.result) {
    const { correct, score } = qz.result;
    const ratio = a.max ? score / a.max : 0;
    const cheer =
      ratio >= 0.8
        ? "Quá đỉnh! Đúng chất dân Bách khoa — học là phải tới nơi tới chốn."
        : ratio >= 0.5
          ? "Ổn áp đấy! Lướt lại mấy câu sai bên dưới, lần sau chắc tay hơn nhiều."
          : "Chưa như ý lần này thôi — dân BK không bỏ cuộc. Ôn lại phần sai bên dưới rồi phục thù ở bài sau nhé.";
    const illoName = ratio >= 0.8 ? "quizHigh" : ratio >= 0.5 ? "quizMid" : "quizLow";
    return (
      <div className="card pad" style={{ maxWidth: 640, margin: "24px auto", textAlign: "center" }}>
        {ratio >= 0.8 ? <Trophy /> : null}
        <Illo name={illoName} cls="lg" />
        <h3 style={{ fontSize: 22, margin: "8px 0 4px" }}>Đã nộp bài — có điểm ngay!</h3>
        <p style={{ color: "var(--muted)", margin: 0 }}>
          Hệ thống chấm tự động: đúng <b>{correct}/{(a.questions ?? []).length}</b> câu.
        </p>
        <p style={{ color: "var(--brand-ink)", fontWeight: 600, fontSize: 14.5, margin: "9px 0 0" }}>{cheer}</p>
        <div className={"score " + scoreClass(score)} style={{ fontSize: 56, margin: "14px 0" }}>
          {fmtScore(score)}
          <span style={{ fontSize: 22, color: "var(--muted)" }}>/{a.max}</span>
        </div>
        <div style={{ textAlign: "left", display: "grid", gap: 10, margin: "10px 0 20px" }}>
          {(a.questions ?? []).map((q, i) => {
            const mine = qz.answers[i];
            const ok = mine === q.a;
            return (
              <div key={i} className={"quiz-opt " + (ok ? "right" : "wrong")} style={{ cursor: "default" }}>
                <span className="k">{ok ? "✓" : "✕"}</span>
                <span>
                  <b>Câu {i + 1}:</b> {q.q}
                  <br />
                  <span style={{ fontSize: 13, color: "var(--muted)" }}>
                    Đáp án đúng: {q.opts[q.a]}
                    {mine === undefined ? " · Bạn chưa trả lời" : ok ? "" : " · Bạn chọn: " + q.opts[mine]}
                  </span>
                </span>
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
          <button className="btn" onClick={() => go("s-grades")}>Xem ở Điểm &amp; phản hồi</button>
          <button className="btn ghost" onClick={() => go("s-assign")}>Về danh sách bài tập</button>
        </div>
      </div>
    );
  }

  /* ---------- Taking screen ---------- */
  // Quiz assignments always carry questions (mock data + lecturer-created quizzes).
  const q = a.questions![qz.idx];
  const answered = Object.keys(qz.answers).length;
  const mm = String(Math.floor(qz.left / 60)).padStart(2, "0");
  const ss = String(qz.left % 60).padStart(2, "0");
  const ringOff = (97.4 * (1 - qz.left / (qz.total || (a.duration ?? 15) * 60))).toFixed(1);

  const openOverview = () => {
    openModal({
      icon: "grid",
      title: "Tổng quan câu hỏi",
      desc: "Đã trả lời " + answered + "/" + (a.questions ?? []).length + " câu — bấm vào số câu để nhảy tới câu đó.",
      body: (
        <>
          <div className="qgrid">
            {(a.questions ?? []).map((_, i) => {
              const isAns = qz.answers[i] !== undefined;
              const isCur = i === qz.idx;
              return (
                <button
                  key={i}
                  type="button"
                  className={"qcell" + (isAns ? " done" : "") + (isCur ? " cur" : "")}
                  aria-label={"Câu " + (i + 1) + (isCur ? " (đang làm)" : isAns ? " (đã trả lời)" : " (chưa trả lời)")}
                  onClick={() => {
                    setSession((s) => (s ? { ...s, idx: i } : s));
                    closeModal();
                  }}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
          <div className="qlegend">
            <span><span className="qsw done" />Đã làm</span>
            <span><span className="qsw cur" />Đang làm</span>
            <span><span className="qsw" />Chưa làm</span>
          </div>
          <div className="modal-foot">
            <button className="btn ghost" onClick={closeModal}>Đóng</button>
          </div>
        </>
      ),
    });
  };

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 18 }}>
        <div>
          <b className="quiz-title">{a.title}</b>
          <div style={{ fontSize: 13, color: "var(--muted)" }}>
            {app.courses.find((c) => c.id === a.course)?.code} · Chấm tự động khi nộp bài
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flex: "none" }}>
          <button className="btn ghost sm" onClick={openOverview}>
            <Icon name="grid" size={15} /> Tổng quan
          </button>
          <span className={"timer-pill ring" + (qz.left <= 60 ? " low" : "")}>
            <svg className="tr-svg" width="30" height="30" viewBox="0 0 36 36">
              <circle className="tr-bg" cx="18" cy="18" r="15.5" />
              <circle className="tr-fg" cx="18" cy="18" r="15.5" strokeDasharray="97.4" strokeDashoffset={ringOff} />
            </svg>
            <span className="tr-txt">{mm}:{ss}</span>
          </span>
        </div>
      </div>
      <div className="progress" style={{ marginBottom: 6 }}>
        <i style={{ width: Math.round((answered / (a.questions ?? []).length) * 100) + "%" }} />
      </div>
      <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 18 }}>
        Đã trả lời {answered}/{(a.questions ?? []).length} câu
      </div>
      <div className="card pad">
        <div className="tag" style={{ marginBottom: 8 }}>Câu {qz.idx + 1} / {(a.questions ?? []).length}</div>
        <h4 style={{ margin: "0 0 18px", fontSize: 17.5, lineHeight: 1.5 }}>{q.q}</h4>
        <div style={{ display: "grid", gap: 10 }}>
          {q.opts.map((o, i) => (
            <button
              key={i}
              type="button"
              className={"quiz-opt" + (qz.answers[qz.idx] === i ? " sel" : "")}
              onClick={() => setSession((s) => (s ? { ...s, answers: { ...s.answers, [s.idx]: i } } : s))}
            >
              <span className="k">{"ABCD"[i]}</span>
              <span>{o}</span>
            </button>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, marginTop: 18, flexWrap: "wrap" }}>
        <button className="btn ghost" disabled={qz.idx === 0} onClick={() => setSession((s) => (s ? { ...s, idx: s.idx - 1 } : s))}>
          <Icon name="chevL" size={15} /> Câu trước
        </button>
        <div style={{ display: "flex", gap: 10 }}>
          {qz.idx < (a.questions ?? []).length - 1 ? (
            <button className="btn" onClick={() => setSession((s) => (s ? { ...s, idx: s.idx + 1 } : s))}>
              Câu tiếp <Icon name="chevR" size={15} />
            </button>
          ) : (
            <button className="btn" onClick={finish}>
              <Icon name="send" size={15} /> Nộp bài &amp; xem điểm
            </button>
          )}
        </div>
      </div>
      {qz.idx < (a.questions ?? []).length - 1 && (
        <div style={{ textAlign: "right", marginTop: 10 }}>
          <button className="link-btn" onClick={finish}>
            Nộp bài ngay ({answered}/{(a.questions ?? []).length} câu đã làm)
          </button>
        </div>
      )}
    </>
  );
}
