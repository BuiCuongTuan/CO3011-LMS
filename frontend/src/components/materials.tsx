import type { Course, Material, MaterialKind } from "../types";
import { Icon } from "./Icon";
import { useApp } from "../context/AppContext";
import { materialService } from "../services/material.service";
import { getApiErrorMessage } from "../services/apiClient";

type Notify = (html: string, icon?: string) => void;

/** Tải file qua fetch để lỗi (403/404/...) hiện thành thông báo thay vì làm app điều hướng sang trang lỗi. */
export async function downloadMaterial(m: Material, toast: Notify) {
  if (!m.fileId) return;
  try {
    const blob = await materialService.fetchFile(m.fileId);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = m.fileName || m.t;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    toast("Đã tải xuống <b>" + m.t + "</b>", "download");
  } catch (err) {
    toast("<b>Không tải được tài liệu</b> — " + getApiErrorMessage(err), "alert");
  }
}

/** Mở PDF ở tab mới. Tab được mở ngay trong lúc click (tránh bị chặn popup), nạp nội dung sau khi tải xong. */
async function previewPdf(m: Material, toast: Notify) {
  if (!m.fileId) return;
  const tab = window.open("", "_blank");
  try {
    const blob = await materialService.fetchFile(m.fileId, true);
    const url = URL.createObjectURL(blob);
    if (tab) tab.location.href = url;
    else window.open(url, "_blank");
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  } catch (err) {
    tab?.close();
    toast("<b>Không xem được tài liệu</b> — " + getApiErrorMessage(err), "alert");
  }
}

/** Khóa gom nhóm chương: bỏ khác biệt hoa/thường và khoảng trắng thừa. */
export const chapterKey = (c: string) => c.normalize("NFC").replace(/\s+/g, " ").trim().toLowerCase();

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
        <button className="btn ghost sm" onClick={() => downloadMaterial(m, toast)}>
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
  const labels = new Map<string, string>(); // khóa chuẩn hóa -> tên hiển thị (lấy cách viết đầu tiên)
  mats.forEach((m) => {
    const key = m.chapter ? chapterKey(m.chapter) : OTHER;
    if (!labels.has(key)) labels.set(key, m.chapter ? m.chapter.replace(/\s+/g, " ").trim() : OTHER);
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
              <span className="mg-label">{labels.get(k)}</span>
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
  const { toast } = useApp();
  return (_course: Course | undefined, m: Material) => {
    if (m.kind === "pdf") void previewPdf(m, toast);
    else void downloadMaterial(m, toast);
  };
}
