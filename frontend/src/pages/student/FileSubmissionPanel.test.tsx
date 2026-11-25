import { beforeEach, afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import FileSubmissionPanel from "./FileSubmissionPanel";
import { submissionService } from "../../services/submission.service";
import type { Assignment } from "../../types";
import type { SubmissionItem } from "../../services/types";
const app = vi.hoisted(() => ({ updateMine: vi.fn(), toast: vi.fn() }));
vi.mock("../../context/AppContext", () => ({ useApp: () => app }));
vi.mock("../../services/submission.service", () => ({ submissionService: { getMySubmissionHistory: vi.fn(), submitFile: vi.fn(), downloadFile: vi.fn() } }));
const assignment: Assignment = { id: "1", course: "1", title: "FILE", type: "file", desc: "", deadline: "01/01/2099, 00:00", deadlineAt: "2099-01-01T00:00:00Z", max: 10, allowLate: false, mine: { state: "todo" }, subs: [] };
const submission: SubmissionItem = { id: "9", assignmentId: "1", studentId: "4", status: "SUBMITTED", submittedAt: "2026-11-24T10:00:00Z", isLate: false, attemptNo: 1, note: "Ghi chú cũ", file: { id: "5", originalName: "answer.pdf", uploadedAt: "2026-11-24T00:00:00Z", mimeType: "application/pdf", sizeBytes: 6 } };
beforeEach(() => { vi.resetAllMocks(); vi.mocked(submissionService.getMySubmissionHistory).mockResolvedValue([]); });
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });
const choose = async () => {
  await screen.findByLabelText("Chọn file bài nộp");
  const file = new File(["answer"], "answer.pdf", { type: "application/pdf" });
  fireEvent.change(screen.getByLabelText("Chọn file bài nộp"), { target: { files: [file] } });
  return file;
};
it("renders historical scores, feedback and notes and downloads the chosen attempt", async () => {
  vi.mocked(submissionService.getMySubmissionHistory).mockResolvedValue([{ ...submission, status: "GRADED", score: 8, feedback: "Cần bổ sung", gradedAt: "2026-11-25T00:00:00Z" }]);
  vi.mocked(submissionService.downloadFile).mockResolvedValue(new Blob(["answer"]));
  const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
  const create = vi.fn(() => "blob:file"); vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: create, revokeObjectURL: vi.fn() }));
  render(<FileSubmissionPanel assignment={assignment} />);
  expect(await screen.findByText("Cần bổ sung")).toBeTruthy(); expect(screen.getByText("Ghi chú cũ")).toBeTruthy();
  expect(screen.getByText(/Điểm: 8\/10/)).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: "Tải bài nộp lần 1" }));
  await waitFor(() => expect(submissionService.downloadFile).toHaveBeenCalledWith("9")); expect(click).toHaveBeenCalled();
});
it("rejects oversized and unsupported files before calling submission API", async () => {
  render(<FileSubmissionPanel assignment={assignment} />); await choose();
  const large = new File(["x"], "large.pdf"); Object.defineProperty(large, "size", { value: 10 * 1024 * 1024 + 1 });
  fireEvent.change(screen.getByLabelText("Chọn file bài nộp"), { target: { files: [large] } });
  expect(screen.getByRole("alert").textContent).toContain("10 MB");
  fireEvent.change(screen.getByLabelText("Chọn file bài nộp"), { target: { files: [new File(["x"], "answer.exe")] } });
  expect(screen.getByRole("alert").textContent).toContain("Chỉ hỗ trợ");
  expect((screen.getByRole("button", { name: "Nộp bài" }) as HTMLButtonElement).disabled).toBe(true);
  expect(submissionService.submitFile).not.toHaveBeenCalled();
});
it("submits the file and note once and keeps the recorded attempt if history refresh fails", async () => {
  vi.mocked(submissionService.submitFile).mockResolvedValue({ ...submission, note: "Ghi chú mới" });
  render(<FileSubmissionPanel assignment={assignment} />); const file = await choose();
  await userEvent.type(screen.getByLabelText("Ghi chú bài nộp"), "Ghi chú mới");
  await userEvent.click(screen.getByRole("button", { name: "Nộp bài" }));
  expect(await screen.findByText("Lịch sử nộp bài (1 lần)")).toBeTruthy();
  expect(submissionService.submitFile).toHaveBeenCalledWith("1", file, "Ghi chú mới", expect.stringMatching(/^[a-f0-9-]{36}$/));
  vi.mocked(submissionService.getMySubmissionHistory).mockRejectedValue({ message: "History unavailable" });
  await userEvent.click(screen.getByRole("button", { name: "Tải lại lịch sử" }));
  expect(await screen.findByRole("alert")).toBeTruthy(); expect(screen.getByText("Lịch sử nộp bài (1 lần)")).toBeTruthy();
  expect(submissionService.submitFile).toHaveBeenCalledTimes(1);
});
it("network retry reuses the request ID and locks the pending payload", async () => {
  vi.mocked(submissionService.submitFile).mockRejectedValueOnce({ code: "NETWORK_ERROR", message: "timeout" }).mockResolvedValueOnce(submission);
  render(<FileSubmissionPanel assignment={assignment} />); await choose();
  await userEvent.click(screen.getByRole("button", { name: "Nộp bài" }));
  const retry = await screen.findByRole("button", { name: "Thử xác nhận lại" });
  expect((screen.getByLabelText("Ghi chú bài nộp") as HTMLTextAreaElement).disabled).toBe(true);
  await userEvent.click(retry);
  expect(await screen.findByText("Lịch sử nộp bài (1 lần)")).toBeTruthy();
  const calls = vi.mocked(submissionService.submitFile).mock.calls;
  expect(calls).toHaveLength(2); expect(calls[1][3]).toBe(calls[0][3]);
});
it("recovers a committed submission from history after losing its response", async () => {
  vi.mocked(submissionService.submitFile).mockImplementation(async (_id, _file, _note, requestId) => {
    vi.mocked(submissionService.getMySubmissionHistory).mockResolvedValue([{ ...submission, requestId }]);
    throw { code: "NETWORK_ERROR" };
  });
  render(<FileSubmissionPanel assignment={assignment} />); await choose();
  await userEvent.click(screen.getByRole("button", { name: "Nộp bài" }));
  expect(await screen.findByText("Lịch sử nộp bài (1 lần)")).toBeTruthy();
  expect(submissionService.submitFile).toHaveBeenCalledTimes(1); expect(screen.queryByRole("alert")).toBeNull();
});
it("blocks expired assignments but allows late submission when configured", async () => {
  const expired = { ...assignment, deadlineAt: "2020-01-01T00:00:00Z" };
  const view = render(<FileSubmissionPanel assignment={expired} />);
  const input = await screen.findByLabelText("Chọn file bài nộp"); expect((input as HTMLInputElement).disabled).toBe(true);
  expect(screen.getByText(/Đã hết hạn nộp bài/)).toBeTruthy();
  view.rerender(<FileSubmissionPanel assignment={{ ...expired, allowLate: true }} />);
  expect((screen.getByLabelText("Chọn file bài nộp") as HTMLInputElement).disabled).toBe(false);
});
it("recovers from an initial history error with the retry action", async () => {
  vi.mocked(submissionService.getMySubmissionHistory).mockRejectedValueOnce({ message: "Mất kết nối" }).mockResolvedValueOnce([submission]);
  render(<FileSubmissionPanel assignment={assignment} />); expect(await screen.findByRole("alert")).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: "Tải lại lịch sử" }));
  expect(await screen.findByText("Lịch sử nộp bài (1 lần)")).toBeTruthy();
});
