import type { ReactNode } from "react";
import type { Assignment } from "../../types";
import { useParams } from "react-router-dom";
import { Icon } from "../../components/Icon";
import { MineChip, StatusChip, TypeChip } from "../../components/ui";
import { useApp } from "../../context/AppContext";
import { fmtScore, remainingInfo, scoreClass } from "../../data/helpers";
import FileSubmissionPanel from "./FileSubmissionPanel";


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
  const { assignments, courses, assignId, go } = app;

const activeAssignId = paramAssignId || assignId;

// Tìm đúng bài tập theo ID trên URL
const a = assignments.find(
  (x) => x.id === activeAssignId
);

// Tìm môn học tương ứng
const c = a
  ? courses.find((x) => x.id === a.course)
  : undefined;

// Tránh lỗi khi API chưa tải xong
if (!a || !c) {
  return (
    <div className="card pad" role="status">
      <h3>Đang tải dữ liệu bài tập...</h3>
      <p>
        Nếu bài tập không xuất hiện, hãy quay lại
        danh sách bài tập và kiểm tra kết nối.
      </p>
      <button
        className="btn ghost"
        onClick={() => go("s-assign")}
      >
        Quay lại danh sách bài tập
      </button>
    </div>
  );
}

// Chỉ sử dụng dữ liệu khi đã tồn tại
const m = a.mine;
const urg = remainingInfo(a);


  const cap = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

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
  } else {
  action = <FileSubmissionPanel assignment={a} />;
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
