import type { Course, Material, MaterialKind } from "../types";
import { Icon } from "./Icon";
import { useApp } from "../context/AppContext";
import { materialService } from "../services/material.service";

export const downloadMaterial = (m: Material) => {
  if (m.fileId) window.location.assign(materialService.getFileDownloadUrl(m.fileId));
};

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

export function MatRow({ m, lect, delay, onPreview, onDelete, onRename }: { m: Material; lect?: boolean; delay?: number; onPreview?: (m: Material) => void; onDelete?: (m: Material) => void; onRename?: (m: Material) => void }) {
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
        {m.kind === "pdf" ? (
          <button className="btn ghost sm" onClick={() => onPreview && onPreview(m)}>
            <Icon name="eye" size={15} /> Xem trước
          </button>
        ) : null}
        <button className="btn ghost sm" onClick={() => { downloadMaterial(m); toast("Đang tải xuống <b>" + m.t + "</b>", "download"); }}>
          <Icon name="download" size={15} /> Tải xuống
        </button>
        {lect ? (
          <button className="mat-del" aria-label="Đổi tên tài liệu" title="Đổi tên tài liệu" onClick={() => onRename && onRename(m)}>
            <Icon name="edit" size={16} />
          </button>
        ) : null}
        {lect ? (
          <button className="mat-del" aria-label="Xóa tài liệu" title="Xóa tài liệu" onClick={() => onDelete && onDelete(m)}>
            <Icon name="x" size={16} />
          </button>
        ) : null}
      </div>
    </div>
  );
}

// Materials grouped by chapter (tự nhiên: "Chương 2" trước "Chương 10"; không có chương -> "Khác" cuối), newest first.
export function MatList({ mats, lect, onPreview, onDelete, onRename }: { mats: Material[]; lect?: boolean; onPreview?: (m: Material) => void; onDelete?: (m: Material) => void; onRename?: (m: Material) => void }) {
  const OTHER = "Khác";
  const groups = new Map<string, Material[]>();
  mats.forEach((m) => {
    const key = m.chapter || OTHER;
    groups.set(key, [...(groups.get(key) || []), m]);
  });
  const keys = Array.from(groups.keys()).sort((a, b) =>
    a === OTHER ? 1 : b === OTHER ? -1 : a.localeCompare(b, "vi", { numeric: true })
  );
  let delay = 0;
  return (
    <>
      {keys.map((k) => {
        const items = groups.get(k)!.slice().sort((a, b) => parseMatDate(b.date).getTime() - parseMatDate(a.date).getTime());
        return (
          <div key={k}>
            <div className="mat-group-head">
              <span className="mg-label">{k}</span>
              <span className="mg-count">{items.length} tài liệu</span>
            </div>
            {items.map((m, i) => {
              const d = delay;
              delay += 55;
              return <MatRow key={m.id ?? k + "-" + i} m={m} lect={lect} delay={d} onPreview={onPreview} onDelete={onDelete} onRename={onRename} />;
            })}
          </div>
        );
      })}
    </>
  );
}

// "Xem trước": PDF mở ở tab mới, các loại khác tải về.
export function useMatPreview() {
  return (_course: Course | undefined, m: Material) => {
    if (!m.fileId) return;
    if (m.kind === "pdf") window.open(materialService.getFilePreviewUrl(m.fileId), "_blank", "noopener");
    else downloadMaterial(m);
  };
}
