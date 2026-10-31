import type { Course, Material, MaterialKind } from "../types";
import { Icon } from "./Icon";
import { useApp } from "../context/AppContext";

export const MAT_KIND: Record<MaterialKind, { lab: string; icon: string }> = {
  slide: { lab: "Slide bài giảng", icon: "present" },
  pdf: { lab: "Tài liệu PDF", icon: "fileText" },
  video: { lab: "Video bài giảng", icon: "play" },
  link: { lab: "Liên kết ngoài", icon: "link2" },
  doc: { lab: "Tài liệu đính kèm", icon: "fileText" },
};
export const matKind = (m: Material): { lab: string; icon: string } => MAT_KIND[m.kind] || MAT_KIND.doc;

function parseMatDate(d: string): Date {
  const m = String(d || "").match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  return m ? new Date(+m[3], +m[2] - 1, +m[1]) : new Date(0);
}

// Simulated document preview modal (paper sheet), as in the original app.
export function openMatPreview(course: Course | undefined, m: Material): { course: Course | undefined; m: Material } {
  return { course, m };
}

export function MatRow({ m, lect, delay, onPreview, onDelete }: { m: Material; lect?: boolean; delay?: number; onPreview?: (m: Material) => void; onDelete?: (m: Material) => void }) {
  const { toast } = useApp();
  const k = matKind(m);
  return (
    <div className="mat-card" style={{ animationDelay: (delay || 0) + "ms" }}>
      <div className={"mat-tile " + m.kind}>
        <Icon name={k.icon} size={23} />
      </div>
      <div className="mat-main">
        <h5>{m.t}</h5>
        <div className="mat-meta">
          <span className="mat-kind">{k.lab}</span>
          <span className="msep" />
          <span>{m.size}</span>
          <span className="msep" />
          <span>Đăng ngày {m.date}</span>
        </div>
      </div>
      <div className="mat-actions">
        <button className="btn ghost sm" onClick={() => onPreview && onPreview(m)}>
          <Icon name="eye" size={15} /> Xem trước
        </button>
        <button className="btn ghost sm" onClick={() => toast("Đang tải xuống <b>" + m.t + "</b>", "download")}>
          <Icon name="download" size={15} /> Tải xuống
        </button>
        {lect ? (
          <button className="mat-del" aria-label="Xóa tài liệu" title="Xóa tài liệu" onClick={() => onDelete && onDelete(m)}>
            <Icon name="x" size={16} />
          </button>
        ) : null}
      </div>
    </div>
  );
}

// Materials grouped by kind (Slide / PDF / Video / Link / Doc), newest first.
export function MatList({ mats, lect, onPreview, onDelete }: { mats: Material[]; lect?: boolean; onPreview?: (m: Material) => void; onDelete?: (m: Material) => void }) {
  const order: MaterialKind[] = ["slide", "pdf", "video", "link", "doc"];
  const groups: Record<string, Material[]> = {};
  mats.forEach((m) => {
    const key = MAT_KIND[m.kind] ? m.kind : "doc";
    (groups[key] = groups[key] || []).push(m);
  });
  let delay = 0;
  return (
    <>
      {order
        .filter((k) => groups[k])
        .map((k) => {
          const items = groups[k].slice().sort((a, b) => parseMatDate(b.date).getTime() - parseMatDate(a.date).getTime());
          return (
            <div key={k}>
              <div className="mat-group-head">
                <span className="mg-label">{MAT_KIND[k].lab}</span>
                <span className="mg-count">{items.length} tài liệu</span>
              </div>
              {items.map((m, i) => {
                const d = delay;
                delay += 55;
                return <MatRow key={k + "-" + i} m={m} lect={lect} delay={d} onPreview={onPreview} onDelete={onDelete} />;
              })}
            </div>
          );
        })}
    </>
  );
}

// Preview modal body used with the app modal system.
export function MatPreviewBody({ course: _course, m }: { course: Course | undefined; m: Material }) {
  const { closeModal, toast } = useApp();
  const k = matKind(m);
  return (
    <>
      <div className="preview-sheet">
        <div className="pv-kicker">{k.lab}</div>
        <h4>{m.t}</h4>
        <div className="pv-line" style={{ width: "88%" }} />
        <div className="pv-line" style={{ width: "94%" }} />
        <div className="pv-line" style={{ width: "76%" }} />
        <div className="pv-line" style={{ width: "90%" }} />
        <div className="pv-line" style={{ width: "58%" }} />
      </div>
      <p style={{ fontSize: 13, color: "var(--muted)", margin: "14px 0 0" }}>
        Đây là khung xem trước trong bản demo — tải xuống để mở file đầy đủ trên máy của bạn.
      </p>
      <div className="modal-foot">
        <button className="btn ghost" onClick={closeModal}>Đóng</button>
        <button
          className="btn"
          onClick={() => {
            closeModal();
            toast("Đang tải xuống <b>" + m.t + "</b>", "download");
          }}
        >
          <Icon name="download" size={16} /> Tải xuống
        </button>
      </div>
    </>
  );
}

export function useMatPreview() {
  const { openModal } = useApp();
  return (course: Course | undefined, m: Material) => {
    const k = matKind(m);
    openModal({
      icon: k.icon,
      title: "Xem trước tài liệu",
      desc: (course ? course.code + " · " : "") + k.lab + " · " + m.size + " · Đăng ngày " + m.date,
      body: <MatPreviewBody course={course} m={m} />,
    });
  };
}
