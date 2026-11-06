
import { useEffect, useRef, useState } from "react";
import type { Assignment } from "../../types";
import type { FileMetadata } from "../../services/types";
import { assignmentService } from "../../services/assignment.service";
import { getApiErrorMessage } from "../../services/apiClient";
import { useApp } from "../../context/AppContext";

function AttachmentsBody({
  assignmentId,
}: {
  assignmentId: string;
}) {
  const { toast } = useApp();

  const [attachments, setAttachments] = useState<FileMetadata[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const inputRef = useRef<HTMLInputElement>(null);

  // Tải lại danh sách file từ Backend
  const refresh = async () => {
    const data = await assignmentService.getAssignmentById(assignmentId);
    setAttachments(data.attachments ?? []);
  };

  useEffect(() => {
    let active = true;

    assignmentService
      .getAssignmentById(assignmentId)
      .then((data) => {
        if (active) setAttachments(data.attachments ?? []);
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [assignmentId]);

  // Upload file đề bài
  const upload = async () => {
    if (!selectedFile || busy) return;

    setBusy(true);
    setError("");

    try {
      await assignmentService.uploadAttachment(
        assignmentId,
        selectedFile
      );

      await refresh();

      setSelectedFile(null);
      if (inputRef.current) {
        inputRef.current.value = "";
      }

      toast("Đã tải file đề bài lên thành công.", "checkCircle");
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  // Gỡ file đính kèm
  const remove = async (fileId: string) => {
    if (busy) return;

    if (!window.confirm("Bạn chắc chắn muốn gỡ file này?")) {
      return;
    }

    setBusy(true);
    setError("");

    try {
      await assignmentService.deleteAttachment(
        assignmentId,
        fileId
      );

      await refresh();
      toast("Đã gỡ file đính kèm.", "checkCircle");
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const downloadUrl = (fileId: string) =>
    `/api/v1/assignments/${encodeURIComponent(assignmentId)}` +
    `/attachments/${encodeURIComponent(fileId)}/download`;

  return (
    <div>
      <div className="field">
        <label>Thêm file đề bài / hướng dẫn</label>

        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx,.pptx,.zip"
          disabled={busy}
          onChange={(e) =>
            setSelectedFile(e.target.files?.[0] ?? null)
          }
        />

        {selectedFile && (
          <p style={{ fontSize: 13 }}>
            Đã chọn: <b>{selectedFile.name}</b>
          </p>
        )}

        <button
          type="button"
          className="btn"
          disabled={!selectedFile || busy}
          onClick={upload}
          style={{ marginTop: 12 }}
        >
          {busy ? "Đang xử lý..." : "Tải file lên"}
        </button>
      </div>

      {error && (
        <p role="alert" style={{ color: "var(--red, #b42318)" }}>
          {error}
        </p>
      )}

      <div className="divider" />

      <h4>File đã đính kèm</h4>

      {loading ? (
        <p>Đang tải danh sách...</p>
      ) : attachments.length === 0 ? (
        <p style={{ color: "var(--muted)" }}>
          Chưa có file đính kèm.
        </p>
      ) : (
        attachments.map((file) => (
          <div
            className="list-row"
            key={file.id}
            style={{ marginTop: 10 }}
          >
            <div className="grow">
              <h5>{file.originalName}</h5>
              <div className="sub">
                {(file.sizeBytes / 1024).toFixed(1)} KB
              </div>
            </div>

            <a
              className="btn ghost sm"
              href={downloadUrl(file.id)}
              target="_blank"
              rel="noopener noreferrer"
            >
              Tải xuống
            </a>

            <button
              type="button"
              className="btn ghost sm"
              disabled={busy}
              onClick={() => remove(file.id)}
            >
              Gỡ
            </button>
          </div>
        ))
      )}
    </div>
  );
}

export function useManageAttachments() {
  const { openModal } = useApp();

  return (assignment: Assignment) => {
    openModal({
      icon: "fileUp",
      title: "Quản lý file đề bài",
      desc: assignment.title,
      wide: true,
      body: (
        <AttachmentsBody assignmentId={assignment.id} />
      ),
    });
  };
}
