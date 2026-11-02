import type { ReactNode } from "react";
import type { Assignment, Submission } from "../../types";
import { useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { Icon } from "../../components/Icon";
import { MineChip, StatusChip, TypeChip } from "../../components/ui";
import { useApp } from "../../context/AppContext";
import { demoNow, fmtScore, parseDeadline, remainingInfo, scoreClass } from "../../data/helpers";

function fmtWhen(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return p(d.getDate()) + "/" + p(d.getMonth() + 1) + "/" + d.getFullYear() + ", " + p(d.getHours()) + ":" + p(d.getMinutes());
}

function MetaCell({ icon, lab, val }: { icon: string; lab: ReactNode; val: ReactNode }) {
  return (
    <div className="meta-cell">
      <span className="m-ic"><Icon name={icon} size={17} /></span>
      <div className="m-lab">{lab}</div>
      <div className="m-val">{val}</div>
    </div>
  );
}

function InfoRow2({ icon, lab, children }: { icon: string; lab: ReactNode; children: ReactNode }) {
  return (
    <div className="info-row2">
      <span className="i-ic"><Icon name={icon} size={17} /></span>
      <div>
        <div className="i-lab">{lab}</div>
        <div className="i-val">{children}</div>
      </div>
    </div>
  );
}

function LateChip({ assign: a }: { assign: Assignment }) {
  return a.allowLate ? (
    <StatusChip tone="amber">Cho phép nộp trễ</StatusChip>
  ) : (
    <StatusChip tone="red">Không nộp trễ</StatusChip>
  );
}

export default function StudentDetail() {
  const app = useApp();
  const { assignId: paramAssignId } = useParams<{ assignId: string }>();
  const { assignments, courses, assignId, go, toast, updateMine, updateAssignment, pushNotif } = app;
  const activeAssignId = paramAssignId || assignId;
  const a = assignments.find((x) => x.id === activeAssignId) || assignments[0];
  const c = courses.find((x) => x.id === a.course) || courses[0];
  const m = a.mine;
  const urg = remainingInfo(a);
  const [picked, setPicked] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const cap = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

  const submitFile = () => {
    if (!picked) return;
    const now = demoNow();
    const dl = parseDeadline(a.deadline);
    const late = dl ? now.getTime() > dl.getTime() : false;
    updateMine(a.id, { state: "submitted", when: fmtWhen(now), late, file: picked });
    // keep the lecturer roster in sync for the demo student
    updateAssignment(a.id, {
      subs: a.subs.map((s) => (s[1] === "2211045" ? [s[0], s[1], fmtWhen(now).slice(0, 11) + fmtWhen(now).slice(13), late ? "late" : "ontime", s[4]] as Submission : s)),
    });
    pushNotif({
      icon: "checkCircle",
      title: "Đã ghi nhận bài nộp: " + a.title,
      body: "Hệ thống đã nhận file " + picked + " — chờ giảng viên chấm.",
      view: "s-assign",
      course: a.course,
      assign: a.id,
    });
    toast("<b>Đã nộp bài thành công</b>" + (late ? " — nộp trễ." : " — đúng hạn.") + " Giảng viên sẽ chấm và phản hồi trên hệ thống.", "checkCircle");
    setPicked(null);
  };

  let action;
  if (a.type === "quiz") {
    if (m.state === "graded") {
      action = (
        <div className="card pad">
          <b>Kết quả của bạn</b>
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 12 }}>
            <span className={"score " + scoreClass(m.score)} style={{ fontSize: 40 }}>
              {fmtScore(m.score)}
              <span style={{ fontSize: 18, color: "var(--muted)" }}>/{a.max}</span>
            </span>
            <div>
              <MineChip assign={a} />
              <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 6 }}>
                Nộp lúc {m.when}
                {m.late ? <> · <b style={{ color: "var(--amber)" }}>Nộp trễ</b></> : " · Đúng hạn"}
              </div>
            </div>
          </div>
          {m.feedback ? (
            <div className="feedback-box" style={{ marginTop: 14 }}>
              <b>Nhận xét của giảng viên:</b>
              {m.feedback}
            </div>
          ) : null}
        </div>
      );
    } else if (m.state === "submitted") {
      action = (
        <div className="card pad">
          <b>Đã nộp bài</b>
          <p style={{ color: "var(--muted)", margin: "8px 0 0" }}>
            Hệ thống đã chấm tự động. Xem điểm của bạn ở mục <b>Điểm &amp; phản hồi</b>.
          </p>
        </div>
      );
    } else {
      action = (
        <div className="card ready-panel">
          <span className="caption" style={{ color: "rgba(255,255,255,.75)" }}>Trắc nghiệm · chấm tự động</span>
          <h4>Sẵn sàng làm bài?</h4>
          <p className="r-sub">Hít một hơi thật sâu, đọc kỹ từng câu — điểm sẽ có ngay khi bạn nộp bài.</p>
          <div className="ready-kpis">
            <div className="k"><b>{(a.questions ?? []).length}</b><span>Số câu hỏi</span></div>
            <div className="k"><b>{a.duration} phút</b><span>Thời gian làm</span></div>
            <div className="k"><b>{a.max}</b><span>Điểm tối đa</span></div>
          </div>
          <p className="r-sub" style={{ marginBottom: 16 }}>Hết giờ hệ thống sẽ tự nộp bài với các câu đã chọn.</p>
          <button className="btn-light" onClick={() => /^\d+$/.test(a.id) ? go("s-quiz", { assignId: a.id }) : go("s-quizzes")}>
            <Icon name="zap" size={17} /> Bắt đầu làm bài
          </button>
        </div>
      );
    }
  } else if (m.state === "todo") {
    action = (
      <div className="card pad">
        <b>Nộp bài</b>
        <div
          className={"dropzone" + (over ? " over" : "")}
          role="button"
          tabIndex={0}
          aria-label="Chọn file bài nộp"
          style={{ marginTop: 14 }}
          onClick={() => fileRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              fileRef.current?.click();
            }
          }}
          onDragOver={(e) => { e.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            if (e.dataTransfer.files.length) setPicked(e.dataTransfer.files[0].name);
          }}
        >
          <Icon name="upload" size={34} />
          <b>Kéo thả file vào đây hoặc bấm để chọn file</b>
          <span>PDF, DOCX, ZIP · tối đa 10 MB</span>
        </div>
        <input
          type="file"
          ref={fileRef}
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) setPicked(e.target.files[0].name);
          }}
        />
        {picked && (
          <div className="list-row" style={{ marginTop: 12, boxShadow: "none" }}>
            <div className="file-ic pdf"><Icon name="fileText" size={20} /></div>
            <div className="grow">
              <h5>{picked}</h5>
              <div className="sub">Sẵn sàng để nộp</div>
            </div>
            <StatusChip tone="green">Đã chọn file</StatusChip>
          </div>
        )}
        <div style={{ display: "flex", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
          <button className="btn" disabled={!picked} onClick={submitFile}>
            <Icon name="send" size={16} /> Nộp bài
          </button>
          <span style={{ fontSize: 13, color: "var(--muted)", alignSelf: "center" }}>Bài nộp đúng hạn trước {a.deadline}.</span>
        </div>
      </div>
    );
  } else {
    action = (
      <div className="card pad">
        <b>Bài đã nộp</b>
        <div className="list-row" style={{ marginTop: 12, boxShadow: "none" }}>
          <div className="file-ic pdf"><Icon name="fileText" size={20} /></div>
          <div className="grow">
            <h5>{m.file || "BaiNop.pdf"}</h5>
            <div className="sub">
              Nộp lúc {m.when}
              {m.late ? <> · <b style={{ color: "var(--amber)" }}>Nộp trễ</b></> : " · Đúng hạn"}
            </div>
          </div>
          <MineChip assign={a} />
        </div>
        {m.state === "graded" && (
          <>
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 16 }}>
              <span className={"score " + scoreClass(m.score)} style={{ fontSize: 34 }}>
                {fmtScore(m.score)}
                <span style={{ fontSize: 16, color: "var(--muted)" }}>/{a.max}</span>
              </span>
              <span style={{ fontSize: 13.5, color: "var(--muted)" }}>Điểm do giảng viên {c.lecturer} chấm</span>
            </div>
            {m.feedback ? (
              <div className="feedback-box" style={{ marginTop: 12 }}>
                <b>Phản hồi của giảng viên:</b>
                {m.feedback}
              </div>
            ) : null}
          </>
        )}
        <div style={{ marginTop: 14 }}>
          <button
            className="btn ghost sm"
            onClick={() => {
              updateMine(a.id, { state: "todo" });
              toast("Bạn có thể chọn file mới để nộp thay thế bản cũ.", "edit");
            }}
          >
            <Icon name="edit" size={14} /> Nộp lại (thay thế bản cũ)
          </button>{" "}
          <span style={{ fontSize: 12.5, color: "var(--muted)" }}>Chỉ áp dụng trước hạn nộp.</span>
        </div>
      </div>
    );
  }

  return (
    <>
      <button className="back-link" onClick={() => go("s-assign")}>
        <Icon name="chevL" size={15} /> Tất cả bài tập
      </button>
      <div className="grid" style={{ gridTemplateColumns: "1.65fr 1fr", alignItems: "start" }} id="detail-grid">
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="card detail-hero">
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", position: "relative", zIndex: 1 }}>
              <TypeChip assign={a} />
              <LateChip assign={a} />
              <MineChip assign={a} />
            </div>
            <h3>{a.title}</h3>
            <div className="d-sub">
              <span className="mono" style={{ fontWeight: 700, color: "var(--brand-ink)" }}>{c.code}</span> · {c.name} · GV {c.lecturer}
            </div>
            <p className="d-desc">{a.desc}</p>
            <div className="meta-grid">
              <MetaCell icon="clock" lab="Hạn nộp" val={a.deadline} />
              <MetaCell icon="star" lab="Điểm tối đa" val={a.max + " điểm"} />
              <MetaCell icon={a.type === "quiz" ? "zap" : "fileUp"} lab="Hình thức" val={a.type === "quiz" ? "Trắc nghiệm · tự động" : "Nộp file đính kèm"} />
              <MetaCell
                icon="timer"
                lab={a.type === "quiz" ? "Thời gian làm" : "Thời gian còn lại"}
                val={a.type === "quiz" ? (a.duration ?? 15) + " phút · " + (a.questions ?? []).length + " câu" : cap(urg.label)}
              />
            </div>
            {a.criteria ? (
              <>
                <div className="divider" style={{ position: "relative", zIndex: 1 }} />
                <div className="tag" style={{ marginBottom: 6, position: "relative", zIndex: 1 }}>Tiêu chí chấm</div>
                <div style={{ fontSize: 14, position: "relative", zIndex: 1 }}>{a.criteria}</div>
              </>
            ) : null}
          </div>
          {action}
        </div>
        <div className="card info-panel">
          <h4>Thông tin bài tập</h4>
          <InfoRow2 icon="clock" lab="Hạn nộp"><b>{a.deadline}</b></InfoRow2>
          <InfoRow2 icon="timer" lab="Thời gian còn lại">{cap(urg.label)}</InfoRow2>
          <InfoRow2 icon="star" lab="Điểm tối đa">{a.max} điểm</InfoRow2>
          <InfoRow2 icon="alert" lab="Nộp trễ">
            {a.allowLate ? "Được phép — hệ thống đánh dấu “Nộp trễ”, điểm do GV quyết định" : "Không được phép sau hạn nộp"}
          </InfoRow2>
          <InfoRow2 icon={a.type === "quiz" ? "zap" : "fileUp"} lab="Hình thức">
            {a.type === "quiz" ? "Trắc nghiệm · chấm tự động" : "Nộp file đính kèm"}
          </InfoRow2>
          {a.type === "quiz" && (
            <InfoRow2 icon="clock" lab="Thời gian làm">{a.duration ?? 15} phút · {(a.questions ?? []).length} câu</InfoRow2>
          )}
          <p style={{ fontSize: 12.5, color: "var(--muted)", lineHeight: 1.6, margin: "14px 0 12px" }}>
            Mọi mốc thời gian tính theo giờ hệ thống. Bài nộp sau hạn sẽ được đánh dấu rõ trong bảng điểm.
          </p>
        </div>
      </div>
    </>
  );
}
