import { useEffect, useRef, useState } from "react";
import type { Assignment } from "../../types";
import type { SubmissionItem } from "../../services/types";
import { submissionService } from "../../services/submission.service";
import { getApiErrorMessage } from "../../services/apiClient";
import { useApp } from "../../context/AppContext";
import { parseDeadline } from "../../data/helpers";

const formatDate = (value: string) => new Date(value).toLocaleString("vi-VN");
const MAX_SIZE = 10 * 1024 * 1024;
// The server decides lateness. The client clock may be skewed, so only lock the
// form once the deadline is clearly past; inside this window the server answers.
const CLOCK_SKEW_TOLERANCE_MS = 5 * 60 * 1000;
export default function FileSubmissionPanel({ assignment }: { assignment: Assignment }) {
  const { updateMine, toast } = useApp();
  const [history, setHistory] = useState<SubmissionItem[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [uncertain, setUncertain] = useState(false);
  const [now, setNow] = useState(Date.now());
  const fileRef = useRef<HTMLInputElement>(null);
  const requestId = useRef<string | undefined>();
  const submitting = useRef(false);
  const active = useRef(true);
  const deadline = assignment.deadlineAt ? new Date(assignment.deadlineAt) : parseDeadline(assignment.deadline);
  const pastByClientClock = !assignment.allowLate && !!deadline && now > deadline.getTime();
  const closed = pastByClientClock && now > deadline!.getTime() + CLOCK_SKEW_TOLERANCE_MS;

  const syncMine = (latest?: SubmissionItem) => updateMine(assignment.id, {
    state: latest ? (latest.status === "GRADED" ? "graded" : "submitted") : "todo",
    when: latest ? formatDate(latest.submittedAt) : undefined,
    late: latest?.isLate, file: latest?.file?.originalName,
    score: latest?.score ?? undefined, feedback: latest?.feedback ?? undefined,
  });
  useEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    let cancelled = false;
    setLoading(true); setError("");
    submissionService.getMySubmissionHistory(assignment.id)
      .then((items) => {
        if (cancelled) return;
        setHistory(items);
        const latest = items[0];
        updateMine(assignment.id, {
          state: latest ? (latest.status === "GRADED" ? "graded" : "submitted") : "todo",
          when: latest ? formatDate(latest.submittedAt) : undefined,
          late: latest?.isLate, file: latest?.file?.originalName,
          score: latest?.score ?? undefined, feedback: latest?.feedback ?? undefined,
        });
      })
      .catch((err) => { if (!cancelled) setError(getApiErrorMessage(err)); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [assignment.id, updateMine, retry]);

  const accept = (result: SubmissionItem, items = history) => {
    const next = [result, ...items.filter((item) => item.id !== result.id)].sort((a, b) => b.attemptNo - a.attemptNo);
    setHistory(next);
    syncMine(next[0]); setSelectedFile(null); setNote(""); setUncertain(false); requestId.current = undefined;
    if (fileRef.current) fileRef.current.value = "";
    toast(result.isLate ? "Đã nộp bài thành công — nộp trễ." : "Đã nộp bài thành công — đúng hạn.", "checkCircle");
  };
  const submit = async () => {
    if (!selectedFile || submitting.current || (closed && !uncertain)) return;
    submitting.current = true; setBusy(true); setError("");
    requestId.current ??= crypto.randomUUID();
    try {
      const result = await submissionService.submitFile(assignment.id, selectedFile, note, requestId.current);
      if (active.current) accept(result);
    } catch (err) {
      if (!active.current) return;
      const networkError = typeof err === "object" && err !== null && "code" in err && err.code === "NETWORK_ERROR";
      if (networkError) {
        setUncertain(true);
        try {
          const items = await submissionService.getMySubmissionHistory(assignment.id);
          if (!active.current) return;
          setHistory(items);
          const saved = items.find((item) => item.requestId === requestId.current);
          if (saved) { accept(saved, items); return; }
        } catch { /* Retain the same request ID for a safe retry. */ }
        setError("Chưa xác nhận được kết quả do mất kết nối. Bấm Thử xác nhận lại để gửi lại cùng yêu cầu, không tạo lần nộp trùng.");
      } else {
        setUncertain(false);
        setError(getApiErrorMessage(err));
      }
    } finally {
      submitting.current = false;
      if (active.current) setBusy(false);
    }
  };
  const download = async (item: SubmissionItem) => {
    try {
      const blob = await submissionService.downloadFile(item.id);
      if (!active.current) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a"); link.href = url; link.download = item.file?.originalName || "bai-nop"; link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) { if (active.current) setError(getApiErrorMessage(err)); }
  };
  const choose = (file: File | null) => {
    requestId.current = undefined; setError("");
    if (file && (!/\.(pdf|docx|pptx|zip)$/i.test(file.name) || file.size > MAX_SIZE)) {
      setSelectedFile(null);
      if (fileRef.current) fileRef.current.value = "";
      setError(file.size > MAX_SIZE ? "File vượt quá giới hạn 10 MB." : "Chỉ hỗ trợ PDF, DOCX, PPTX và ZIP.");
      return;
    }
    setSelectedFile(file);
  };
  if (loading) return <div className="card pad" role="status">Đang tải lịch sử bài nộp...</div>;
  return <div className="card pad">
    <h4>{history.length ? "Bài đã nộp" : "Nộp bài"}</h4>
    {error && <p role="alert" style={{ color: "var(--red, #b42318)" }}>{error}</p>}
    <button className="btn ghost sm" disabled={busy} onClick={() => setRetry((n) => n + 1)}>Tải lại lịch sử</button>
    {closed && <p role="status">Đã hết hạn nộp bài. Bài tập không cho phép nộp trễ.</p>}
    {pastByClientClock && !closed && <p role="status">Theo giờ trên máy bạn, hạn nộp đã qua. Máy chủ sẽ xác nhận bài có được nhận hay không.</p>}
    <div className="field" style={{ marginTop: 18 }}>
      <label htmlFor="submission-file">{history.length ? "Chọn file để nộp lại" : "Chọn file bài nộp"}</label>
      <input id="submission-file" ref={fileRef} type="file" accept=".pdf,.docx,.pptx,.zip" disabled={busy || closed || uncertain} onChange={(e) => choose(e.target.files?.[0] ?? null)} />
      <p style={{ fontSize: 12, color: "var(--muted)" }}>PDF, DOCX, PPTX hoặc ZIP · Tối đa 10 MB mỗi lần nộp.</p>
      {selectedFile && <p>Đã chọn: <b>{selectedFile.name}</b> · {(selectedFile.size / 1024).toFixed(1)} KB</p>}
    </div>
    <div className="field">
      <label htmlFor="submission-note">Ghi chú bài nộp</label>
      <textarea id="submission-note" rows={3} maxLength={2000} value={note} disabled={busy || closed || uncertain} onChange={(e) => { setNote(e.target.value); requestId.current = undefined; }} />
      <small>{note.length}/2000 ký tự</small>
    </div>
    <button type="button" className="btn" style={{ marginTop: 14 }} onClick={() => void submit()} disabled={!selectedFile || busy || (closed && !uncertain)}>
      {busy ? "Đang nộp..." : uncertain ? "Thử xác nhận lại" : history.length ? "Nộp lại bài" : "Nộp bài"}
    </button>
    <p style={{ fontSize: 12, color: "var(--muted)" }}>{assignment.allowLate ? "Có thể nộp trễ; hệ thống sẽ đánh dấu bài nộp quá hạn." : "Không được nộp sau thời hạn."} Thời gian tiếp nhận do máy chủ quyết định.</p>
    {history.length > 0 && <div style={{ marginTop: 24 }}>
      <h4>Lịch sử nộp bài ({history.length} lần)</h4>
      {history.map((item) => <div className="card pad" key={item.id} style={{ marginTop: 12 }}>
        <div className="list-row"><div className="grow">
          <h5>Lần {item.attemptNo}: {item.file?.originalName ?? "File bài nộp"}</h5>
          <div className="sub">{formatDate(item.submittedAt)} · {item.isLate ? "Nộp trễ" : "Đúng hạn"} · {item.status === "GRADED" ? `Điểm: ${item.score ?? "—"}/${assignment.max}` : "Chờ chấm"}</div>
        </div>{item.file && <button className="btn ghost sm" onClick={() => void download(item)}>Tải bài nộp lần {item.attemptNo}</button>}</div>
        {item.note && <p style={{ whiteSpace: "pre-wrap" }}><b>Ghi chú:</b> {item.note}</p>}
        {item.status === "GRADED" && <div className="feedback-box" style={{ whiteSpace: "pre-wrap" }}><b>Nhận xét của giảng viên:</b> {item.feedback || "Chưa có nhận xét."}{item.gradedAt && <p>Chấm lúc {formatDate(item.gradedAt)}</p>}</div>}
      </div>)}
    </div>}
  </div>;
}
