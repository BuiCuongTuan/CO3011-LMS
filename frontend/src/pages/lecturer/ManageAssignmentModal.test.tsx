import { beforeEach, afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useCreateAssign } from "./modals";
import { useManageAssignment } from "./ManageAssignmentModal";
import { assignmentService } from "../../services/assignment.service";
import { toAssignment } from "../../data/apiMappers";
import type { Modal } from "../../types";
const app = vi.hoisted(() => ({ openModal: vi.fn(), closeModal: vi.fn(), reloadCourses: vi.fn(), toast: vi.fn(), go: vi.fn(), courses: [{ id: "1", code: "CO3011" }] }));
vi.mock("../../context/AppContext", () => ({ useApp: () => app }));
vi.mock("../../services/assignment.service", () => ({ assignmentService: { getAssignmentById: vi.fn(), updateAssignment: vi.fn(), publishAssignment: vi.fn(), deleteAssignment: vi.fn(), createAssignment: vi.fn() } }));
const item = { id: "1", courseId: "1", title: "Draft FILE", description: "Yêu cầu", type: "FILE" as const, deadlineAt: "2099-01-01T00:00:00Z", allowLate: false, maxScore: 10, isPublished: false, publishedAt: null, submissionCount: { total: 2, submitted: 0, graded: 0 } };
function Open() { const manage = useManageAssignment(); return <button onClick={() => manage(toAssignment(item))}>Mở quản lý</button>; }
async function open() {
  render(<Open />); await userEvent.click(screen.getByText("Mở quản lý"));
  const modal = app.openModal.mock.calls[0][0] as Modal;
  render(<>{modal.body}</>); await screen.findByLabelText("Tiêu đề");
}
beforeEach(() => {
  vi.resetAllMocks(); app.reloadCourses.mockResolvedValue(undefined);
  vi.mocked(assignmentService.createAssignment).mockResolvedValue(item);
  vi.mocked(assignmentService.getAssignmentById).mockResolvedValue(item);
  vi.mocked(assignmentService.updateAssignment).mockResolvedValue(item);
  vi.mocked(assignmentService.publishAssignment).mockResolvedValue({ ...item, publishedAt: "2026-11-24T00:00:00Z", isPublished: true });
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });
it("edits a draft and explicitly publishes it after saving", async () => {
  await open(); const actor = userEvent.setup();
  await actor.clear(screen.getByLabelText("Tiêu đề")); await actor.type(screen.getByLabelText("Tiêu đề"), "Bài đã sửa");
  await actor.click(screen.getByLabelText("Cho phép nộp trễ"));
  await actor.click(screen.getByRole("button", { name: "Lưu và công bố" }));
  await waitFor(() => expect(app.closeModal).toHaveBeenCalled());
  expect(assignmentService.updateAssignment).toHaveBeenCalledWith("1", expect.objectContaining({ title: "Bài đã sửa", allowLate: true }));
  expect(assignmentService.publishAssignment).toHaveBeenCalledWith("1"); expect(app.reloadCourses).toHaveBeenCalled();
});
it("requires a concrete deletion confirmation and surfaces backend conflicts", async () => {
  vi.mocked(assignmentService.deleteAssignment).mockRejectedValue({ message: "Không thể xóa bài tập đã có bài nộp." });
  await open(); await userEvent.click(screen.getByRole("button", { name: "Xóa bài tập" }));
  expect(assignmentService.deleteAssignment).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole("button", { name: "Xác nhận xóa" }));
  expect(await screen.findByText("Không thể xóa bài tập đã có bài nộp.")).toBeTruthy(); expect(app.closeModal).not.toHaveBeenCalled();
});
it("prevents score changes and deletion when submissions already exist", async () => {
  vi.mocked(assignmentService.getAssignmentById).mockResolvedValue({ ...item, isPublished: true, submissionCount: { total: 2, submitted: 1, graded: 0 } });
  await open(); expect((screen.getByLabelText("Điểm tối đa") as HTMLInputElement).disabled).toBe(true);
  expect(screen.queryByRole("button", { name: "Xóa bài tập" })).toBeNull(); expect(screen.queryByRole("button", { name: "Lưu và công bố" })).toBeNull();
});
it("keeps a failed publish reviewable and allows retry without creating another assignment", async () => {
  vi.mocked(assignmentService.publishAssignment).mockRejectedValueOnce({ message: "Publish failed" }).mockResolvedValueOnce({ ...item, isPublished: true });
  await open(); await userEvent.click(screen.getByRole("button", { name: "Lưu và công bố" }));
  expect(await screen.findByRole("alert")).toBeTruthy(); expect(app.closeModal).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole("button", { name: "Lưu và công bố" }));
  await waitFor(() => expect(app.closeModal).toHaveBeenCalled()); expect(assignmentService.publishAssignment).toHaveBeenCalledTimes(2);
});

function Create() { const create = useCreateAssign(); return <button onClick={() => create("1")}>Tạo mới</button>; }
async function openCreate() {
  render(<Create />); await userEvent.click(screen.getByText("Tạo mới"));
  const modal = app.openModal.mock.calls[0][0] as Modal; render(<>{modal.body}</>);
  await userEvent.type(screen.getByPlaceholderText("VD: Báo cáo Milestone 2 — Kế hoạch dự án"), "Bài tập nháp");
}
it("creates a draft without publishing, so attachments can be added first", async () => {
  await openCreate(); await userEvent.click(screen.getByRole("button", { name: "Lưu bản nháp" }));
  await waitFor(() => expect(app.closeModal).toHaveBeenCalled());
  expect(assignmentService.createAssignment).toHaveBeenCalledTimes(1); expect(assignmentService.publishAssignment).not.toHaveBeenCalled();
  expect(app.reloadCourses).toHaveBeenCalled();
});
it("retries a failed initial publication using the saved draft ID", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.mocked(assignmentService.publishAssignment).mockRejectedValueOnce({ message: "Publish failed" }).mockResolvedValueOnce({ ...item, isPublished: true });
  await openCreate(); await userEvent.click(screen.getByRole("button", { name: "Tạo và công bố" }));
  await waitFor(() => expect(app.toast).toHaveBeenCalled());
  expect(app.closeModal).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole("button", { name: "Tạo và công bố" }));
  await waitFor(() => expect(app.closeModal).toHaveBeenCalled());
  expect(assignmentService.createAssignment).toHaveBeenCalledTimes(1); expect(assignmentService.updateAssignment).toHaveBeenCalledWith("1", expect.any(Object));
  expect(assignmentService.publishAssignment).toHaveBeenCalledTimes(2);
});
