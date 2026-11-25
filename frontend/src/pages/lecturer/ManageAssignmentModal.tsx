import { useEffect, useState } from "react";
import type { Assignment } from "../../types";
import type { AssignmentItem } from "../../services/types";
import { assignmentService } from "../../services/assignment.service";
import { getApiErrorMessage } from "../../services/apiClient";
import { useApp } from "../../context/AppContext";

function localDate(iso: string) {
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}
function ManageAssignmentBody({ id }: { id: string }) {
  const app = useApp();
  const [item, setItem] = useState<AssignmentItem | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState("");
  const [maxScore, setMaxScore] = useState("10");
  const [allowLate, setAllowLate] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [confirmDelete, setConfirmDelete] = useState(false);
  useEffect(() => {
    let active = true;
    setError("");
    assignmentService.getAssignmentById(id).then((value) => {
      if (!active) return;
      setItem(value); setTitle(value.title); setDescription(value.description ?? "");
      setDeadline(localDate(value.deadlineAt)); setMaxScore(String(value.maxScore)); setAllowLate(value.allowLate);
    }).catch((err) => { if (active) setError(getApiErrorMessage(err)); });
    return () => { active = false; };
  }, [id, retry]);
  const act = async (action: "save" | "publish" | "delete") => {
    if (busy || !item) return;
    const date = new Date(deadline), score = Number(maxScore);
    if (action !== "delete" && (!title.trim() || title.trim().length > 255 || !Number.isFinite(date.getTime()) || !Number.isFinite(score) || score < 1 || score > 100)) {
      setError("Nhập tiêu đề tối đa 255 ký tự, hạn nộp hợp lệ và điểm tối đa từ 1 đến 100."); return;
    }
    setBusy(true); setError("");
    let changed = false;
    try {
      if (action === "delete") await assignmentService.deleteAssignment(id);
      else {
        const saved = await assignmentService.updateAssignment(id, { title: title.trim(), description, deadlineAt: date.toISOString(), allowLate, maxScore: score });
        setItem(saved);
        changed = true;
        if (action === "publish") {
          const published = await assignmentService.publishAssignment(id);
          setItem(published);
        }
      }
      changed = true;
      await app.reloadCourses();
      app.closeModal();
      app.toast(action === "delete" ? "Đã xóa bài tập." : action === "publish" ? "Đã công bố bài tập." : "Đã lưu bài tập.", "checkCircle");
    } catch (err) {
      if (changed) await app.reloadCourses().catch(() => undefined);
      setError((changed ? "Thông tin bài tập đã lưu. " : "") + getApiErrorMessage(err));
    } finally { setBusy(false); }
  };
  if (!item) return <>{error ? <><p role="alert">{error}</p><button className="btn" onClick={() => setRetry((n) => n + 1)}>Thử lại</button></> : <p role="status">Đang tải bài tập...</p>}</>;
  const hasSubmissions = (item.submissionCount?.submitted ?? 0) > 0;
  const published = !!item.publishedAt || item.isPublished;
  return <>
    {error && <p role="alert">{error}</p>}
    <p><b>{published ? "Đã công bố" : "Bản nháp — sinh viên chưa thấy bài tập"}</b></p>
    <fieldset disabled={busy} style={{ border: 0, padding: 0, margin: 0 }}>
      <div className="field"><label htmlFor="edit-assignment-title">Tiêu đề</label><input id="edit-assignment-title" maxLength={255} value={title} onChange={(e) => setTitle(e.target.value)} /></div>
      <div className="field"><label htmlFor="edit-assignment-description">Mô tả / yêu cầu</label><textarea id="edit-assignment-description" rows={4} value={description} onChange={(e) => setDescription(e.target.value)} /></div>
      <div className="field"><label htmlFor="edit-assignment-deadline">Hạn nộp</label><input id="edit-assignment-deadline" type="datetime-local" value={deadline} onChange={(e) => setDeadline(e.target.value)} /></div>
      <div className="field"><label htmlFor="edit-assignment-score">Điểm tối đa</label><input id="edit-assignment-score" type="number" min={1} max={100} step="0.01" disabled={hasSubmissions} value={maxScore} onChange={(e) => setMaxScore(e.target.value)} /></div>
      <label><input type="checkbox" checked={allowLate} onChange={(e) => setAllowLate(e.target.checked)} /> Cho phép nộp trễ</label>
    </fieldset>
    {hasSubmissions && <p>Đã có bài nộp: không thể xóa bài tập hoặc thay đổi điểm tối đa.</p>}
    <div className="modal-foot">
      <button className="btn ghost" disabled={busy} onClick={app.closeModal}>Đóng</button>
      <button className="btn" disabled={busy} onClick={() => void act("save")}>Lưu thay đổi</button>
      {!published && <button className="btn" disabled={busy} onClick={() => void act("publish")}>Lưu và công bố</button>}
      {!hasSubmissions && <button className="btn ghost danger" disabled={busy} onClick={() => setConfirmDelete(true)}>Xóa bài tập</button>}
    </div>
    {confirmDelete && <div className="note-box" role="alert">
      <p>Xóa bài tập này? Sinh viên sẽ không còn thấy bài tập.</p>
      <button className="btn ghost" disabled={busy} onClick={() => setConfirmDelete(false)}>Hủy xóa</button>
      <button className="btn danger" disabled={busy} onClick={() => void act("delete")}>Xác nhận xóa</button>
    </div>}
  </>;
}
export function useManageAssignment() {
  const { openModal } = useApp();
  return (assignment: Assignment) => openModal({ title: "Quản lý bài tập", desc: assignment.title, wide: true, body: <ManageAssignmentBody id={assignment.id} /> });
}
