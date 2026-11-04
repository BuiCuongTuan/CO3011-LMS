
import { useEffect, useRef, useState } from "react";
import type { Assignment } from "../../types";
import type { SubmissionItem } from "../../services/types";
import { submissionService } from "../../services/submission.service";
import { getApiErrorMessage } from "../../services/apiClient";
import { useApp } from "../../context/AppContext";
import { Icon } from "../../components/Icon";

function formatDate(value: string) {
  return new Date(value).toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function FileSubmissionPanel({
  assignment,
}: {
  assignment: Assignment;
}) {
  const { updateMine, toast } = useApp();

  const [history, setHistory] = useState<SubmissionItem[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const fileRef = useRef<HTMLInputElement>(null);

  // Lấy lịch sử thật từ PostgreSQL
  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError("");
    setHistory([]);

    submissionService
      .getMySubmissionHistory(assignment.id)
      .then((items) => {
        if (cancelled) return;

        setHistory(items);

        const latest = items[0];

        updateMine(assignment.id, latest
          ? {
              state: latest.gradedAt ? "graded" : "submitted",
              when: formatDate(latest.submittedAt),
              late: latest.isLate,
              file: latest.file?.originalName,
              score: latest.score ?? undefined,
              feedback: latest.feedback ?? undefined,
            }
          : {
              state: "todo",
              when: undefined,
              late: undefined,
              file: undefined,
              score: undefined,
              feedback: undefined,
            }
        );
      })
      .catch((err) => {
        if (!cancelled) {
          setError(getApiErrorMessage(err));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [assignment.id, updateMine]);

  const submit = async () => {
    if (!selectedFile || busy) return;

    setBusy(true);
    setError("");

    try {
      const result = await submissionService.submitFile(
        assignment.id,
        selectedFile
      );

      // Đã nộp thành công, không gửi lại nếu tải lịch sử lỗi
      setHistory((old) => [result, ...old]);

      updateMine(assignment.id, {
        state: "submitted",
        when: formatDate(result.submittedAt),
        late: result.isLate,
        file: result.file?.originalName,
        score: undefined,
        feedback: undefined,
      });

      setSelectedFile(null);
      if (fileRef.current) fileRef.current.value = "";

      toast(
        result.isLate
          ? "Đã nộp bài thành công — nộp trễ."
          : "Đã nộp bài thành công — đúng hạn.",
        "checkCircle"
      );

      // Đồng bộ lại lịch sử
      try {
        const items =
          await submissionService.getMySubmissionHistory(assignment.id);

        setHistory(items);
      } catch (err) {
        setError(
          "Bài đã được lưu nhưng chưa tải lại được lịch sử: " +
          getApiErrorMessage(err)
        );
      }
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const latest = history[0];

  if (loading) {
    return <div className="card pad">Đang tải lịch sử bài nộp...</div>;
  }

  return (
    <div className="card pad">
      <h4>{latest ? "Bài đã nộp" : "Nộp bài"}</h4>

      {error && (
        <p role="alert" style={{ color: "#b42318" }}>
          {error}
        </p>
      )}

      {latest && (
        <div className="list-row" style={{ marginTop: 14 }}>
          <div className="file-ic pdf">
            <Icon name="fileText" size={20} />
          </div>

          <div className="grow">
            <h5>{latest.file?.originalName ?? "File đã nộp"}</h5>
            <div className="sub">
              Lần nộp {latest.attemptNo}
              {" · "}
              {formatDate(latest.submittedAt)}
              {" · "}
              {latest.isLate ? "Nộp trễ" : "Đúng hạn"}
            </div>
          </div>
        </div>
      )}

      <div className="field" style={{ marginTop: 18 }}>
        <label>
          {latest ? "Chọn file để nộp lại" : "Chọn file bài nộp"}
        </label>

        <input
          ref={fileRef}
          type="file"
          accept=".pdf,.docx,.pptx,.zip"
          disabled={busy}
          onChange={(e) =>
            setSelectedFile(e.target.files?.[0] ?? null)
          }
        />

        {selectedFile && (
          <p style={{ marginTop: 8 }}>
            Đã chọn: <b>{selectedFile.name}</b>
          </p>
        )}
      </div>

      <button
        type="button"
        className="btn"
        style={{ marginTop: 14 }}
        onClick={submit}
        disabled={!selectedFile || busy}
      >
        <Icon name="send" size={16} />
        {busy
          ? "Đang nộp..."
          : latest
            ? "Nộp lại bài"
            : "Nộp bài"}
      </button>

      <p style={{ fontSize: 12, color: "var(--muted)" }}>
        {assignment.allowLate
          ? "Có thể nộp trễ; hệ thống sẽ đánh dấu bài nộp quá hạn."
          : "Không được nộp sau thời hạn."}
      </p>

      {history.length > 0 && (
        <div style={{ marginTop: 24 }}>
          <h4>Lịch sử nộp bài ({history.length} lần)</h4>

          {history.map((item) => (
            <div className="list-row" key={item.id}>
              <div className="file-ic">
                <Icon name="fileText" size={18} />
              </div>

              <div className="grow">
                <h5>
                  Lần {item.attemptNo}:{" "}
                  {item.file?.originalName ?? "File bài nộp"}
                </h5>

                <div className="sub">
                  {formatDate(item.submittedAt)}
                  {" · "}
                  {item.isLate ? "Nộp trễ" : "Đúng hạn"}
                  {item.score != null
                    ? ` · Điểm: ${item.score}`
                    : ""}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
