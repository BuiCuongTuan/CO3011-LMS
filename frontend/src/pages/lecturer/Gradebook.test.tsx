import { beforeEach, afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Gradebook from "./Gradebook";
import { reportService } from "../../services/report.service";
import type { GradebookResponse, SubmissionStatusResponse } from "../../services/types";
const app = vi.hoisted(() => ({ courses: [{ id: "1", code: "CO3011", name: "LMS" }, { id: "2", code: "EMPTY", name: "Empty" }], go: vi.fn() }));
vi.mock("../../context/AppContext", () => ({ useApp: () => app }));
vi.mock("../../services/report.service", () => ({ reportService: { getGradebook: vi.fn(), getSubmissionStatus: vi.fn() } }));
const report: GradebookResponse = { courseId: 1, course: { code: "CO3011", name: "LMS" }, assignments: [{ id: 1, title: "File /20", type: "FILE", maxScore: 20, deadlineAt: "2026-12-01T00:00:00Z" }],
  rows: [
    { studentId: 1, fullName: "Zero student", email: "zero@hcmut.edu.vn", studentCode: "S1", average10: 0, grades: [{ assignmentId: 1, status: "GRADED", score: 0, isLate: false, attemptNo: 2, submissionId: 9, submittedAt: "2026-11-24T00:00:00Z" }] },
    { studentId: 2, fullName: "Missing student", email: "missing@hcmut.edu.vn", studentCode: "S2", average10: null, grades: [{ assignmentId: 1, status: "NOT_SUBMITTED", score: null, isLate: null, attemptNo: null, submissionId: null, submittedAt: null }] },
    { studentId: 3, fullName: "Waiting student", email: "waiting@hcmut.edu.vn", studentCode: "S3", average10: null, grades: [{ assignmentId: 1, status: "SUBMITTED", score: null, isLate: true, attemptNo: 1, submissionId: 10, submittedAt: "2026-11-24T00:00:00Z" }] },
  ], weeks: [{ weekStart: "2026-11-23", count: 3 }], averageRule: "Điểm trung bình chuẩn hóa về thang 10." };
const status: SubmissionStatusResponse = { assignmentId: 1, totalStudents: 3, submittedCount: 2, lateCount: 1, gradedCount: 1, items: report.rows.map((s) => ({ studentId: s.studentId, fullName: s.fullName, email: s.email, studentCode: s.studentCode, hasSubmitted: s.studentId !== 2, latestSubmission: s.studentId === 2 ? null : { id: 9, assignmentId: 1, studentId: s.studentId, attemptNo: 2, status: s.studentId === 1 ? "GRADED" : "SUBMITTED", isLate: s.studentId === 3, submittedAt: "2026-11-24T00:00:00Z", score: s.studentId === 1 ? 0 : null, note: null, feedback: null } })) };
beforeEach(() => { vi.resetAllMocks(); vi.mocked(reportService.getGradebook).mockResolvedValue(report); vi.mocked(reportService.getSubmissionStatus).mockResolvedValue(status); });
afterEach(cleanup);
it("renders the roster, zero scores, missing and ungraded submissions from APIs", async () => {
  render(<Gradebook />); await screen.findAllByText("File /20");
  expect(screen.getAllByText("Missing student").length).toBeGreaterThan(0); expect(screen.getAllByText("Chưa nộp").length).toBeGreaterThan(0);
  expect(screen.getAllByText("Chờ chấm").length).toBeGreaterThan(0); expect(screen.getAllByText("0,0").length).toBe(2);
  expect(await screen.findByText(/Đã nộp 2\/3/)).toBeTruthy(); expect(reportService.getSubmissionStatus).toHaveBeenCalledWith("1");
  await userEvent.type(screen.getByLabelText("Tìm sinh viên"), "S2");
  expect(screen.getByText(/1 sinh viên · Trang/)).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: "Chấm bài tập này" })); expect(app.go).toHaveBeenCalledWith("l-grade", { gradeSel: "1" });
});
it("switches courses without showing the previous roster and supports empty classes", async () => {
  vi.mocked(reportService.getGradebook).mockImplementation(async (id) => id === "1" ? report : { ...report, courseId: 2, course: { code: "EMPTY", name: "Empty" }, assignments: [], rows: [], weeks: [] });
  render(<Gradebook />); await screen.findAllByText("File /20");
  await userEvent.selectOptions(screen.getByLabelText("Môn học"), "2");
  expect(await screen.findByText("Môn học chưa có sinh viên.")).toBeTruthy(); expect(screen.queryByText("Missing student")).toBeNull();
  expect(screen.getByText("Chưa có bài tập được công bố.")).toBeTruthy();
});
it("shows API errors and retries without inventing report data", async () => {
  vi.mocked(reportService.getGradebook).mockRejectedValueOnce({ message: "Database unavailable" }).mockResolvedValueOnce(report);
  render(<Gradebook />); expect(await screen.findByRole("alert")).toBeTruthy(); expect(screen.queryByRole("columnheader", { name: /File/ })).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "Tải lại báo cáo" })); await screen.findAllByText("File /20");
  await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
});
