import type { Assignment, AssignmentType, Course, Submission } from "../../types";
import { useRef, useState } from "react";
import { Icon } from "../../components/Icon";
import { Dropdown, StatusChip, Switch } from "../../components/ui";
import { randomArt } from "../../components/art";
import { useApp } from "../../context/AppContext";
import { QUIZ_C3 } from "../../data/mockData";
import { demoNow } from "../../data/helpers";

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

function fmtDate(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return p(d.getDate()) + "/" + p(d.getMonth() + 1) + "/" + d.getFullYear();
}

/* ---------------- Create assignment ---------------- */
function CreateAssignBody({ courseId }: { courseId: string }) {
  const app = useApp();
  const c = app.courses.find((x) => x.id === courseId) || app.courses[0];
  const [title, setTitle] = useState("");
  const [type, setType] = useState<AssignmentType>("file");
  const [duration, setDuration] = useState<number | string>(15);
  const [qcount, setQcount] = useState<number | string>(5);
  const [deadline, setDeadline] = useState("2026-10-29T23:59");
  const [max, setMax] = useState<number | string>(10);
  const [allowLate, setAllowLate] = useState(true);
  const [desc, setDesc] = useState("");

  const save = () => {
    if (!title.trim()) {
      app.toast("<b>Thiếu tiêu đề</b> — hãy nhập tiêu đề bài tập.", "alert");
      return;
    }
    const dlTxt = deadline
      ? deadline.slice(8, 10) + "/" + deadline.slice(5, 7) + "/" + deadline.slice(0, 4) + ", " + deadline.slice(11, 16)
      : "29/10/2026, 23:59";
    const base = app.assignments.find((x) => x.course === "c1") || app.assignments[0];
    const roster: Submission[] = (base ? base.subs : []).map((s) => [s[0], s[1], "—", "none", null]);
    const na: Assignment = {
      id: "a" + Date.now(),
      course: c.id,
      title: title.trim(),
      type,
      desc: desc.trim() || "Bài tập mới do giảng viên tạo.",
      deadline: dlTxt,
      max: Number(max) || 10,
      allowLate,
      duration: type === "quiz" ? Number(duration) || 15 : 15,
      questions:
        type === "quiz"
          ? Array.from({ length: Math.max(1, Number(qcount) || 5) }, (_, i) => QUIZ_C3[i % QUIZ_C3.length])
          : QUIZ_C3,
      criteria: "Theo mô tả của giảng viên",
      mine: { state: "todo" },
      subs: roster,
    };
    app.setAssignments((list) => [na, ...list]);
    app.pushNotif({
      icon: "clipboard",
      title: "Bài tập mới: " + na.title,
      body: "Hạn nộp " + dlTxt + (allowLate ? " · Cho phép nộp trễ." : " · Không cho phép nộp trễ."),
      view: "s-assign",
      course: c.id,
      assign: na.id,
    });
    app.closeModal();
    app.toast("<b>Đã tạo bài tập</b> “" + na.title + "”. Sinh viên sẽ nhận thông báo trong ứng dụng.", "checkCircle");
    app.go("l-course", { courseId: c.id, tab: "assigns" });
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
          <div className="seg-radio">
            <label>
              <input type="radio" name="ca-type" value="file" checked={type === "file"} onChange={() => setType("file")} />
              <span><b>Nộp file</b><span>Sinh viên tải file đính kèm, giảng viên chấm tay + phản hồi.</span></span>
            </label>
            <label>
              <input type="radio" name="ca-type" value="quiz" checked={type === "quiz"} onChange={() => setType("quiz")} />
              <span><b>Trắc nghiệm</b><span>Hệ thống chấm tự động ngay khi sinh viên nộp bài.</span></span>
            </label>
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
        <button className="btn" onClick={save}>
          <Icon name="plus" size={15} /> Tạo bài tập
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
      desc: "Giao bài cho lớp " + c.code + " · sinh viên nhận thông báo trong ứng dụng ngay khi tạo.",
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
  const [students, setStudents] = useState<number | string>(45);
  const [desc, setDesc] = useState("");
  const save = () => {
    if (!name.trim() || !code.trim()) {
      app.toast("<b>Thiếu thông tin</b> — hãy nhập tên và mã môn học.", "alert");
      return;
    }
    const art = randomArt();
    const nc: Course = {
      id: "c" + Date.now(),
      art,
      code: code.trim().toUpperCase(),
      name: name.trim(),
      lecturer: app.people.name,
      students: Number(students) || 45,
      banner: "cb-" + ((app.courses.length % 4) + 1),
      icon: "layers",
      desc: desc.trim() || "Môn học mới được tạo trên hệ thống HCMUT Learn.",
    };
    app.setCourses((list) => [...list, nc]);
    app.setMyCourses((list) => [...list, nc.id]);
    app.setMaterials((m) => ({ ...m, [nc.id]: [] }));
    app.closeModal();
    app.toast("<b>Đã tạo môn học " + nc.code + "</b> — nền minh họa được chọn ngẫu nhiên: <b>" + ART_NAMES[art] + "</b>.", "checkCircle");
    app.go("l-courses");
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
            <label>Số sinh viên dự kiến</label>
            <input type="number" value={students} min={1} max={300} onChange={(e) => setStudents(e.target.value)} />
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
          Hệ thống sẽ <b style={{ color: "var(--ink-2)" }}>tự động chọn ngẫu nhiên</b> một illustration trong bộ nền BK (mạng lưới, mã nguồn, bánh răng, biểu đồ, sách, ý tưởng, mạch điện, tốt nghiệp) — mỗi môn một nền khác nhau, không trùng với môn vừa tạo trước đó.
        </p>
      </div>
      <div className="modal-foot">
        <button className="btn ghost" onClick={app.closeModal}>Hủy</button>
        <button className="btn" onClick={save}>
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
      desc: "Môn học xuất hiện ngay trong danh sách bạn phụ trách, kèm một nền minh họa BK được chọn ngẫu nhiên.",
      body: <CreateCourseBody />,
    });
}

/* ---------------- Add material ---------------- */
function AddMaterialBody({ course: c }: { course: Course }) {
  const app = useApp();
  const [title, setTitle] = useState("");
  const [picked, setPicked] = useState("TaiLieuMoi.pdf");
  const fileRef = useRef<HTMLInputElement | null>(null);
  const save = () => {
    const t = title.trim() || picked.replace(/\.[^.]+$/, "").replace(/[_-]/g, " ");
    app.setMaterials((m) => ({
      ...m,
      [c.id]: [{ t, kind: "pdf", size: "2,4 MB", date: fmtDate(demoNow()) }, ...(m[c.id] || [])],
    }));
    app.closeModal();
    app.toast("<b>Đã đăng tài liệu</b> vào môn " + c.code + ". Sinh viên sẽ thấy ngay trong mục Tài liệu.", "checkCircle");
  };
  return (
    <>
      <div className="field">
        <label>Tên tài liệu</label>
        <input placeholder="VD: Slide Chương 4 — Quản lý rủi ro" value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div className="dropzone" role="button" tabIndex={0} onClick={() => fileRef.current?.click()}>
        <Icon name="upload" size={32} />
        <b>Bấm để chọn file tài liệu</b>
        <span>PDF, PPTX, DOCX · quản lý riêng theo môn học này</span>
      </div>
      <input type="file" ref={fileRef} className="hidden" onChange={(e) => e.target.files?.length && setPicked(e.target.files[0].name)} />
      <div className="list-row" style={{ marginTop: 12, boxShadow: "none" }}>
        <div className="file-ic"><Icon name="fileText" size={20} /></div>
        <div className="grow">
          <h5>{picked}</h5>
          <div className="sub">Đã chọn file</div>
        </div>
        <StatusChip tone="green">Sẵn sàng</StatusChip>
      </div>
      <div className="modal-foot">
        <button className="btn ghost" onClick={app.closeModal}>Hủy</button>
        <button className="btn" onClick={save}>
          <Icon name="check" size={15} /> Đăng tài liệu
        </button>
      </div>
    </>
  );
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
