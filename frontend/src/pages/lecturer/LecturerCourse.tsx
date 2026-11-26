import { useState, type ReactNode } from "react";
import { materialService } from "../../services/material.service";
import { getApiErrorMessage } from "../../services/apiClient";
import { useParams, useSearchParams } from "react-router-dom";
import type { Assignment, Course, CourseTab, Material } from "../../types";
import { Icon } from "../../components/Icon";
import { CourseBanner, CourseNav } from "../../components/course";
import { LectAssignRow } from "../../components/cards";
import { MatList, useMatPreview } from "../../components/materials";
import { EmptyIllo } from "../../components/art";
import Roster from "./Roster";
import { useApp } from "../../context/AppContext";
import { initials, parseDeadline, subCounts } from "../../data/helpers";
import { useAddMaterial, useCreateAssign, useRenameMaterial } from "./modals";
import { useManageAttachments } from "./AssignmentAttachmentsModal";

function Overview({ c, assigns, mats, onShowAssigns }: { c: Course; assigns: Assignment[]; mats: Material[]; onShowAssigns: () => void }) {
  let done = 0, slots = 0, pending = 0;
  assigns.forEach((a) => {
    const sc = subCounts(a);
    done += sc.done;
    slots += sc.total;
    pending += sc.waiting;
  });
  const pct = slots ? Math.round((done / slots) * 100) : 0;
  const upcoming = assigns.slice().sort((x, y) => (parseDeadline(x.deadline)?.getTime() ?? 0) - (parseDeadline(y.deadline)?.getTime() ?? 0));
  const stat = (ic: string, num: ReactNode, lbl: ReactNode) => (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
      <Icon name={ic} size={15} />
      <b style={{ color: "var(--ink)" }}>{num}</b> {lbl}
    </span>
  );
  return (
    <>
      <div className="card pad" style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, flexWrap: "wrap" }}>
          <b style={{ fontSize: 15.5 }}>Tình hình nộp bài của lớp</b>
          <span style={{ fontSize: 13, color: "var(--muted)" }}>{done}/{slots} lượt nộp · {pct}%</span>
        </div>
        <div className="progress" style={{ marginTop: 12 }}>
          <i style={{ width: pct + "%" }} />
        </div>
        <div style={{ display: "flex", gap: "12px 26px", flexWrap: "wrap", marginTop: 15, fontSize: 13.5, color: "var(--muted)" }}>
          {stat("folder", mats.length, "tài liệu")}
          {stat("clipboard", assigns.length, "bài tập")}
          {stat("edit", pending, "bài chờ chấm")}
          {stat("users", c.students, "sinh viên")}
        </div>
      </div>
      <div className="sec-head" style={{ margin: "20px 0 12px" }}>
        <h3 style={{ fontSize: 16.5 }}>Bài tập theo hạn nộp</h3>
        <button className="link-btn" onClick={onShowAssigns}>Quản lý bài tập</button>
      </div>
      {upcoming.length ? (
        upcoming.map((a, i) => <LectAssignRow key={a.id} assign={a} idx={i} />)
      ) : (
        <div className="card pad" style={{ fontSize: 14, color: "var(--muted)" }}>
          Chưa có bài tập nào — tạo bài đầu tiên ở mục Bài tập.
        </div>
      )}
    </>
  );
}

export default function LecturerCourse() {
  const app = useApp();
  const { courseId: paramCourseId } = useParams<{ courseId: string }>();
  const [searchParams] = useSearchParams();
  const tabParam = searchParams.get("tab") as CourseTab | null;
  const { courses, assignments, materials, courseId, courseTab, go, setMaterials, openConfirm, toast } = app;
  const activeCourseId = paramCourseId || courseId;
  const c = activeCourseId ? courses.find((x) => x.id === activeCourseId) : courses[0];
  const preview = useMatPreview();
  const addMaterial = useAddMaterial();
  const renameMaterial = useRenameMaterial();
  const createAssign = useCreateAssign();
  const manageAttachments = useManageAttachments();
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [typeFilter, setTypeFilter] = useState<"all" | "file" | "quiz">("all");
  if (!c) return <p style={{ color: "var(--muted)" }}>{courses.length ? "Không tìm thấy môn học." : "Đang tải môn học…"}</p>;
  const mats = materials[c.id] || [];
  const assigns = assignments.filter((a) => a.course === c.id);
  const shownAssigns = assigns.filter(
    (a) =>
      (statusFilter === "all" || (statusFilter === "draft") === (a.published === false)) &&
      (typeFilter === "all" || a.type === typeFilter),
  );
  const activeTabCandidate = tabParam || courseTab;
  const tab = ["overview", "materials", "assigns", "roster"].includes(activeTabCandidate) ? activeTabCandidate : "overview";
  const setTab = (t: CourseTab) => go("l-course", { courseId: c.id, tab: t });

  const deleteMat = (m: Material) =>
    openConfirm({
      title: "Xóa tài liệu này?",
      desc: "Tài liệu “" + m.t + "” sẽ bị gỡ khỏi môn " + c.code + ". Sinh viên sẽ không còn thấy tài liệu này.",
      confirmLabel: "Xóa tài liệu",
      danger: true,
      onConfirm: async () => {
        try {
          await materialService.deleteMaterial(m.id as string);
          setMaterials((all) => ({ ...all, [c.id]: (all[c.id] || []).filter((x) => x.id !== m.id) }));
          toast("Đã xóa tài liệu khỏi môn học.", "check");
        } catch (err) {
          toast("<b>Không xóa được tài liệu</b> — " + getApiErrorMessage(err), "alert");
        }
      },
    });

  let body;
  if (tab === "overview") {
    body = <Overview c={c} assigns={assigns} mats={mats} onShowAssigns={() => setTab("assigns")} />;
  } else if (tab === "materials") {
    body = (
      <>
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12 }}>
          <button className="btn sm" onClick={() => addMaterial(c)}>
            <Icon name="plus" size={15} /> Đăng tài liệu mới
          </button>
        </div>
        {mats.length ? (
          <MatList mats={mats} lect onPreview={(m) => preview(c, m)} onDelete={deleteMat} onRename={(m) => renameMaterial(c, m)} />
        ) : (
          <EmptyIllo name="materials" title="Chưa có tài liệu nào" sub="Bấm “Đăng tài liệu mới” ở trên để chia sẻ slide và bài giảng cho lớp." />
        )}
      </>
    );
  } else if (tab === "assigns") {
    body = (
      <>
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12 }}>
          <button className="btn sm" onClick={() => createAssign(c.id)}>
            <Icon name="plus" size={15} /> Tạo bài tập
          </button>
        </div>
        {assigns.length ? (
          <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
            <select className="input" aria-label="Lọc theo trạng thái" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}>
              <option value="all">Tất cả trạng thái</option>
              <option value="published">Đã công bố</option>
              <option value="draft">Nháp</option>
            </select>
            <select className="input" aria-label="Lọc theo loại" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value as typeof typeFilter)}>
              <option value="all">Tất cả loại</option>
              <option value="file">Nộp file</option>
              <option value="quiz">Quiz</option>
            </select>
          </div>
        ) : null}
        {assigns.length && !shownAssigns.length ? <p className="chart-note">Không có bài tập nào khớp bộ lọc.</p> : null}
        {assigns.length ? (
          shownAssigns.map((a, i) => (
            <LectAssignRow
              key={a.id}
              assign={a}
              idx={i}
              onManageAttachments={
                a.type === "file"
                  ? () => manageAttachments(a)
                  : undefined
              }
            />
          ))

        ) : (
          <EmptyIllo name="assign" title="Chưa có bài tập nào" sub="Bấm “Tạo bài tập” ở trên để giao bài đầu tiên cho lớp." />
        )}
      </>
    );
  } else {
    body = <Roster key={c.id} courseId={c.id} assignmentIds={assigns.map((a) => a.id)} />;
  }

  return (
    <>
      <button className="back-link" onClick={() => go("l-courses")}>
        <Icon name="chevL" size={15} /> Môn học phụ trách
      </button>
      <CourseBanner course={c} subtitle={<>Bạn là giảng viên phụ trách · {c.students} sinh viên</>} />
      <div className="course-layout">
        <CourseNav
          tab={tab}
          onTab={setTab}
          items={[
            { k: "overview", icon: "grid", label: "Tổng quan" },
            { k: "materials", icon: "folder", label: "Tài liệu", n: mats.length },
            { k: "assigns", icon: "clipboard", label: "Bài tập", n: assigns.length },
            { k: "roster", icon: "users", label: "Danh sách lớp" },
          ]}
        />
        <div className="course-main">{body}</div>
      </div>
    </>
  );
}

export { initials };
