import type { AssignmentType, Course, Material } from "../../types";
import { useRef, useState } from "react";
import { Icon } from "../../components/Icon";
import { chapterKey } from "../../components/materials";
import { Dropdown, StatusChip, Switch } from "../../components/ui";
import { courseService } from "../../services/course.service";
import { materialService } from "../../services/material.service";
import { getApiErrorMessage } from "../../services/apiClient";
import { useApp } from "../../context/AppContext";
import { assignmentService } from "../../services/assignment.service";

export const ART_NAMES: Record<string, string> = {
  network: "Mạng lưới liên kết",
  code: "Cửa sổ mã nguồn",
  gear: "Bánh răng hệ thống",
  chart: "Biểu đồ tăng trưởng",
  book: "Sách mở",
  bulb: "Bóng đèn ý tưởng",
  circuit: "Mạch điện tử",
  grad: "Mũ tốt nghiệp",
};

/* ---------------- Create assignment ---------------- */
function CreateAssignBody({ courseId }: { courseId: string }) {
  const app = useApp();
  const [title, setTitle] = useState("");
  const [type, setType] = useState<AssignmentType>("file");
  const [duration, setDuration] = useState<number | string>(15);
  const [qcount, setQcount] = useState<number | string>(5);
  const [deadline, setDeadline] = useState(() => {
  const d = new Date(Date.now() + 7 * 86400000);
  const local = new Date(
    d.getTime() - d.getTimezoneOffset() * 60000
  );
  return local.toISOString().slice(0, 16);
});
  const [max, setMax] = useState<number | string>(10);
  const [allowLate, setAllowLate] = useState(true);
  const [desc, setDesc] = useState("");
  const [busy, setBusy] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);


const save = async (shouldPublish: boolean) => {
  if (busy) return;

  if (!title.trim()) {
    app.toast("Vui lòng nhập tiêu đề bài tập.", "alert");
    return;
  }

  // Chỉ tích hợp FILE ở A8a.
  // QUIZ sẽ nối với module A8b của nhóm.
  if (type !== "file") {
    app.toast(
      "Chức năng tạo QUIZ sẽ được tích hợp cùng A8b.",
      "alert"
    );
    return;
  }

  const deadlineDate = new Date(deadline);
  const score = Number(max);

  if (
    !deadline ||
    Number.isNaN(deadlineDate.getTime()) ||
    deadlineDate.getTime() <= Date.now()
  ) {
    app.toast("Hạn nộp phải là thời điểm tương lai.", "alert");
    return;
  }

  if (!Number.isFinite(score) || score < 1 || score > 100) {
    app.toast("Điểm tối đa phải từ 1 đến 100.", "alert");
    return;
  }

  setBusy(true);

  let createdId: string | null = null;
  let published = false;

  try {
    const payload = {
      title: title.trim(), description: desc.trim(), type: "FILE" as const,
      deadlineAt: deadlineDate.toISOString(), allowLate, maxScore: score,
    };
    const created = savedId
      ? await assignmentService.updateAssignment(savedId, payload)
      : await assignmentService.createAssignment(courseId, payload);
    createdId = created.id;
    setSavedId(created.id);
    if (shouldPublish) {
      await assignmentService.publishAssignment(created.id);
      published = true;
    }

    // 3. Tải lại dữ liệu từ PostgreSQL
    await app.reloadCourses();

    // 4. Thông báo thành công
    app.closeModal();

    app.toast(
      shouldPublish ? "Đã tạo và công bố bài tập!" : "Đã lưu bản nháp. Bạn có thể thêm file đề bài trước khi công bố.",
      "checkCircle"
    );

    app.go("l-course", {
      courseId,
      tab: "assigns"
    });

  } catch (error) {
    console.error("[A8a] Lỗi tạo bài tập:", error);
    if (createdId && !published) await app.reloadCourses().catch(() => undefined);

    if (published) {
      app.toast(
        "Bài tập đã công bố nhưng tải lại danh sách thất bại.",
        "alert"
      );
    } else if (createdId) {
      app.toast(
        "Bản nháp đã được lưu. Bạn có thể thử lại thao tác hoặc đóng để quản lý bản nháp trong danh sách.",
        "alert"
      );
    } else {
      app.toast(
        getApiErrorMessage(error, "Không tạo được bài tập."),
        "alert"
      );
    }
  } finally {
    setBusy(false);
  }
};


  return (
    <>
      <div className="form-sec first">
        <div className="form-sec-t">Thông tin bài tập</div>
        <div className="field">
          <label>Tiêu đề bài tập</label>
          <input placeholder="VD: Báo cáo Milestone 2 — Kế hoạch dự án" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="field">
          <label>Hình thức</label>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {([
              ["file", "Nộp file", "Sinh viên tải file đính kèm, giảng viên chấm tay + phản hồi."],
              ["quiz", "Trắc nghiệm", "Hệ thống chấm tự động ngay khi sinh viên nộp bài."],
            ] as const).map(([value, name, desc]) => {
              const on = type === value;
              return (
                <label
                  key={value}
                  style={{
                    display: "flex", alignItems: "flex-start", gap: 12, margin: 0, padding: "14px 16px", cursor: "pointer",
                    border: `1.5px solid ${on ? "var(--brand)" : "var(--line-strong)"}`, borderRadius: 12,
                    background: on ? "var(--brand-soft)" : "var(--surface)", fontWeight: "normal", transition: "border-color .15s, background .15s",
                  }}
                >
                  <input
                    type="radio" name="ca-type" value={value} checked={on} onChange={() => setType(value)}
                    style={{ flex: "none", width: 16, height: 16, margin: "2px 0 0", padding: 0, accentColor: "var(--brand)" }}
                  />
                  <span style={{ display: "block", minWidth: 0 }}>
                    <b style={{ display: "block", fontSize: 14, color: on ? "var(--brand-ink)" : "var(--ink)" }}>{name}</b>
                    <span style={{ display: "block", marginTop: 2, fontSize: 12.5, lineHeight: 1.45, color: "var(--muted)" }}>{desc}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </div>
        {type === "quiz" && (
          <div className="grid c2" style={{ gap: 12 }}>
            <div className="field">
              <label>Thời gian làm bài (phút)</label>
              <input type="number" value={duration} min={1} max={300} onChange={(e) => setDuration(e.target.value)} />
            </div>
            <div className="field">
              <label>Số câu hỏi</label>
              <input type="number" value={qcount} min={1} max={100} onChange={(e) => setQcount(e.target.value)} />
            </div>
          </div>
        )}
      </div>
      <div className="form-sec">
        <div className="form-sec-t">Cấu hình &amp; yêu cầu</div>
        <div className="grid c2" style={{ gap: 12 }}>
          <div className="field">
            <label>Hạn nộp</label>
            <input type="datetime-local" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
          </div>
          <div className="field">
            <label>Điểm tối đa</label>
            <input type="number" value={max} min={1} max={100} onChange={(e) => setMax(e.target.value)} />
          </div>
        </div>
        <div className="switch-row">
          <div className="grow">
            <b>Cho phép nộp trễ</b>
            <span>Sinh viên vẫn nộp được sau hạn, bài nộp trễ bị đánh dấu riêng.</span>
          </div>
          <Switch checked={allowLate} onChange={setAllowLate} ariaLabel="Cho phép nộp trễ" />
        </div>
        <div className="field" style={{ marginTop: 14 }}>
          <label>Mô tả / yêu cầu</label>
          <textarea rows={3} placeholder="Mô tả yêu cầu bài tập, định dạng nộp, tiêu chí chấm…" value={desc} onChange={(e) => setDesc(e.target.value)} />
        </div>
      </div>
      <div className="modal-foot">
        <button className="btn ghost" onClick={app.closeModal}>Hủy</button>
        <button className="btn ghost" onClick={() => void save(false)} disabled={busy}>Lưu bản nháp</button>
        <button className="btn" onClick={() => void save(true)} disabled={busy}>
          <Icon name="plus" size={15} /> Tạo và công bố
        </button>
      </div>
    </>
  );
}

export function useCreateAssign() {
  const { openModal, courses } = useApp();
  return (courseId: string) => {
    const c = courses.find((x) => x.id === courseId) || courses[0];
    openModal({
      icon: "clipboard",
      title: "Tạo bài tập mới — " + c.code,
      desc: "Giao bài cho lớp " + c.code + " · sinh viên nhận thông báo trong ứng dụng khi công bố.",
      wide: true,
      body: <CreateAssignBody courseId={c.id} />,
    });
  };
}

/* ---------------- Create course ---------------- */
function CreateCourseBody() {
  const app = useApp();
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [desc, setDesc] = useState("");
  const [semester, setSemester] = useState("HK261");
  const [busy, setBusy] = useState(false);
  const save = async () => {
    if (!name.trim() || !code.trim() || !semester.trim()) {
      app.toast("<b>Thiếu thông tin</b> — hãy nhập tên, mã môn học và học kỳ.", "alert");
      return;
    }
    setBusy(true);
    try {
      const created = await courseService.createCourse({
        code: code.trim().toUpperCase(),
        name: name.trim(),
        semester: semester.trim(),
        description: desc.trim() || undefined,
      });
      await app.reloadCourses();
      app.closeModal();
      app.toast("<b>Đã tạo môn học " + created.code + "</b> — nền minh họa được chọn ngẫu nhiên.", "checkCircle");
      if (app.role === "lecturer") app.go("l-courses");
    } catch (err) {
      app.toast("<b>Không tạo được môn học</b> — " + getApiErrorMessage(err), "alert");
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <div className="form-sec first">
        <div className="form-sec-t">Thông tin môn học</div>
        <div className="field">
          <label>Tên môn học</label>
          <input placeholder="VD: Nhập môn trí tuệ nhân tạo" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="grid c2" style={{ gap: 12 }}>
          <div className="field">
            <label>Mã môn học</label>
            <input placeholder="VD: CO4021" value={code} onChange={(e) => setCode(e.target.value)} />
          </div>
          <div className="field">
            <label>Học kỳ</label>
            <input placeholder="VD: HK261" value={semester} onChange={(e) => setSemester(e.target.value)} />
          </div>
        </div>
        <div className="field">
          <label>Mô tả ngắn</label>
          <textarea rows={3} placeholder="Giới thiệu ngắn về môn học…" value={desc} onChange={(e) => setDesc(e.target.value)} />
        </div>
      </div>
      <div className="form-sec">
        <div className="form-sec-t">Hình nền minh họa</div>
        <p style={{ fontSize: 13.5, color: "var(--muted)", margin: 0 }}>
          Backend không lưu ảnh: hệ thống <b style={{ color: "var(--ink-2)" }}>tự động chọn ngẫu nhiên</b> một illustration trong bộ nền BK cho mỗi môn học.
        </p>
      </div>
      <div className="modal-foot">
        <button className="btn ghost" onClick={app.closeModal}>Hủy</button>
        <button className="btn" onClick={save} disabled={busy}>
          <Icon name="plus" size={15} /> Tạo môn học
        </button>
      </div>
    </>
  );
}

export function useCreateCourse() {
  const { openModal } = useApp();
  return () =>
    openModal({
      icon: "book",
      title: "Tạo môn học mới",
      desc: "Môn học được tạo trong hệ thống, kèm một nền minh họa BK được chọn ngẫu nhiên. Thêm giảng viên và sinh viên vào môn sau khi tạo.",
      body: <CreateCourseBody />,
    });
}

/* ---------------- Add material ---------------- */
function ChapterCombobox({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: string[] }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const q = value.trim().toLowerCase();
  const list = options.filter((o) => !q || o.toLowerCase().includes(q));
  const exact = options.some((o) => o.toLowerCase() === q);
  const isNew = !!q && !exact;
  const pick = (v: string) => { onChange(v); setOpen(false); setActive(-1); };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setActive((i) => Math.min(i + 1, list.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => Math.max(i - 1, 0)); }
    else if (e.key === "Enter" && open && active >= 0 && list[active]) { e.preventDefault(); pick(list[active]); }
    else if (e.key === "Escape" && open) { e.stopPropagation(); setOpen(false); }
  };
  const showMenu = open && (list.length > 0 || isNew);
  return (
    <div style={{ position: "relative" }}>
      <input
        placeholder="VD: Chương 1" value={value} role="combobox" aria-expanded={showMenu} aria-autocomplete="list" autoComplete="off"
        onChange={(e) => { onChange(e.target.value); setOpen(true); setActive(-1); }}
        onFocus={() => setOpen(true)} onBlur={() => setOpen(false)} onKeyDown={onKey}
      />
      {showMenu && (
        <ul
          role="listbox"
          style={{
            position: "absolute", zIndex: 20, left: 0, right: 0, top: "calc(100% + 6px)", margin: 0, padding: 6, listStyle: "none",
            maxHeight: 220, overflowY: "auto", background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 12,
            boxShadow: "0 12px 32px -8px rgba(15,40,80,.22)",
          }}
        >
          {list.length > 0 && (
            <li style={{ padding: "4px 10px 6px", fontSize: 11.5, fontWeight: 700, letterSpacing: ".05em", textTransform: "uppercase", color: "var(--muted)" }}>
              Nhóm đã có
            </li>
          )}
          {list.map((o, i) => (
            <li
              key={o} role="option" aria-selected={i === active}
              onMouseDown={(e) => { e.preventDefault(); pick(o); }}
              onMouseEnter={() => setActive(i)}
              style={{
                display: "flex", alignItems: "center", gap: 8, padding: "9px 10px", borderRadius: 8, cursor: "pointer", fontSize: 14,
                background: i === active ? "var(--brand-soft)" : "transparent", color: i === active ? "var(--brand-ink)" : "var(--ink)",
              }}
            >
              <Icon name="folder" size={16} />
              <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{o}</span>
              {o.toLowerCase() === q ? <Icon name="check" size={15} /> : null}
            </li>
          ))}
          {isNew && (
            <li
              role="option" aria-selected={false}
              onMouseDown={(e) => { e.preventDefault(); pick(value.trim()); }}
              style={{ display: "flex", alignItems: "center", gap: 8, padding: "9px 10px", borderRadius: 8, cursor: "pointer", fontSize: 14, color: "var(--brand-ink)", borderTop: list.length ? "1px solid var(--line)" : undefined, marginTop: list.length ? 4 : 0 }}
            >
              <Icon name="plus" size={16} />
              <span style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>Tạo nhóm mới “{value.trim()}”</span>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

function AddMaterialBody({ course: c }: { course: Course }) {
  const app = useApp();
  const [chapter, setChapter] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const chapters = Array.from(
    new Map((app.materials[c.id] || []).filter((m) => m.chapter).map((m) => [chapterKey(m.chapter as string), m.chapter as string])).values()
  );
  const save = async () => {
    if (!files.length) {
      app.toast("<b>Thiếu file</b> — hãy chọn ít nhất một file tài liệu.", "alert");
      return;
    }
    setBusy(true);
    let done = 0;
    try {
      for (const file of files) {
        // Tên tài liệu lấy theo tên file; muốn đổi thì đổi tên sau ở danh sách tài liệu
        const t = file.name.replace(/\.[^.]+$/, "").replace(/[_-]/g, " ");
        await materialService.uploadMaterial(c.id, { title: t, chapter: chapter.trim() || undefined, kind: "doc", file });
        done++;
      }
      app.closeModal();
      app.toast("<b>Đã đăng " + done + " tài liệu</b> vào môn " + c.code + (chapter.trim() ? " · " + chapter.trim() : "") + ".", "checkCircle");
    } catch (err) {
      app.toast("<b>Không đăng được tài liệu" + (done ? " (đã đăng " + done + "/" + files.length + ")" : "") + "</b> — " + getApiErrorMessage(err), "alert");
    } finally {
      if (done) await app.reloadMaterials(c.id).catch(() => undefined);
      setBusy(false);
    }
  };
  return (
    <>
      <div className="field">
        <label>Chương / nhóm tài liệu</label>
        <ChapterCombobox value={chapter} onChange={setChapter} options={chapters} />
        <div className="hint">Các tài liệu cùng chương sẽ được gom thành một nhóm. Bỏ trống nếu không thuộc chương nào.</div>
      </div>
      <div className="dropzone" role="button" tabIndex={0} onClick={() => fileRef.current?.click()}>
        <Icon name="upload" size={32} />
        <b>Bấm để chọn một hoặc nhiều file</b>
        <span>PDF, PPTX, DOCX · quản lý riêng theo môn học này</span>
      </div>
      <input type="file" multiple ref={fileRef} className="hidden" onChange={(e) => {
        const picked = Array.from(e.target.files ?? []);
        e.target.value = ""; // cho phép chọn lại đúng file vừa bỏ
        if (!picked.length) return;
        const key = (f: File) => `${f.name}|${f.size}|${f.lastModified}`;
        // Thêm vào danh sách hiện có (bỏ file trùng) thay vì thay thế
        setFiles((prev) => [...prev, ...picked.filter((f) => !prev.some((p) => key(p) === key(f)))]);
      }} />
      {files.map((f, i) => (
        <div className="list-row" key={i} style={{ marginTop: 10, boxShadow: "none" }}>
          <div className="file-ic"><Icon name="fileText" size={20} /></div>
          <div className="grow">
            <h5>{f.name}</h5>
            <div className="sub">{(f.size / (1024 * 1024)).toFixed(1).replace(".", ",")} MB</div>
          </div>
          <StatusChip tone="green">Sẵn sàng</StatusChip>
          <button
            type="button" aria-label={"Bỏ " + f.name} title="Bỏ file này" disabled={busy}
            onClick={() => setFiles((prev) => prev.filter((_, j) => j !== i))}
            style={{ flex: "none", width: 30, height: 30, display: "flex", alignItems: "center", justifyContent: "center", border: "none", borderRadius: 8, background: "transparent", color: "var(--muted)", cursor: "pointer" }}
          >
            <Icon name="x" size={16} />
          </button>
        </div>
      ))}
      <div className="modal-foot">
        <button className="btn ghost" onClick={app.closeModal}>Hủy</button>
        <button className="btn" onClick={save} disabled={busy}>
          <Icon name="check" size={15} /> Đăng {files.length > 1 ? files.length + " tài liệu" : "tài liệu"}
        </button>
      </div>
    </>
  );
}

/* ---------------- Rename material ---------------- */
function RenameMaterialBody({ course: c, material: m }: { course: Course; material: Material }) {
  const app = useApp();
  const [title, setTitle] = useState(m.t);
  const [busy, setBusy] = useState(false);
  const save = async () => {
    const t = title.trim();
    if (!t) {
      app.toast("<b>Thiếu tên</b> — tên tài liệu không được để trống.", "alert");
      return;
    }
    if (t === m.t) return app.closeModal();
    setBusy(true);
    try {
      await materialService.updateMaterial(m.id as string, { title: t });
      await app.reloadMaterials(c.id);
      app.closeModal();
      app.toast("<b>Đã đổi tên tài liệu</b>.", "checkCircle");
    } catch (err) {
      app.toast("<b>Không đổi được tên</b> — " + getApiErrorMessage(err), "alert");
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <div className="field">
        <label>Tên tài liệu</label>
        <input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => e.key === "Enter" && save()} />
      </div>
      <div className="modal-foot">
        <button className="btn ghost" onClick={app.closeModal}>Hủy</button>
        <button className="btn" onClick={save} disabled={busy}>
          <Icon name="check" size={15} /> Lưu
        </button>
      </div>
    </>
  );
}

export function useRenameMaterial() {
  const { openModal } = useApp();
  return (c: Course, m: Material) =>
    openModal({
      icon: "edit",
      title: "Đổi tên tài liệu",
      desc: c.code + " · " + m.t,
      body: <RenameMaterialBody course={c} material={m} />,
    });
}

export function useAddMaterial() {
  const { openModal } = useApp();
  return (c: Course) =>
    openModal({
      icon: "upload",
      title: "Đăng tài liệu mới — " + c.code,
      desc: "Tài liệu được quản lý riêng theo môn học và sinh viên thấy ngay trong mục Tài liệu.",
      body: <AddMaterialBody course={c} />,
    });
}

export { Dropdown };
