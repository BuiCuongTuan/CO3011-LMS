import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import Roster from "./Roster";
import { courseService } from "../../services/course.service";
import { gradingService, type GradingSubmission } from "../../services/grading.service";

vi.mock("../../services/course.service", () => ({ courseService: { getCourseMembers: vi.fn() } }));
vi.mock("../../services/grading.service", () => ({ gradingService: { submissions: vi.fn() } }));
const student = { id: "1-4", userId: "4", courseId: "1", role: "STUDENT" as const, user: { id: "4", name: "Sinh viên chưa nộp", email: "sv@hcmut.edu.vn", code: "2210004" } };
beforeEach(() => { vi.resetAllMocks(); });
afterEach(cleanup);

it("shows enrolled students without assignments and excludes lecturers", async () => {
  vi.mocked(courseService.getCourseMembers).mockResolvedValue([student, { ...student, id: "1-2", userId: "2", role: "LECTURER", user: { ...student.user, name: "Giảng viên" } }]);
  render(<Roster courseId="1" assignmentIds={[]} />);
  expect(await screen.findByText(student.user.name)).toBeTruthy();
  expect(screen.getByText("2210004")).toBeTruthy();
  expect(screen.queryByText("Giảng viên")).toBeNull();
  expect(screen.getByText("0/0")).toBeTruthy();
});

it("matches latest submissions by student ID and includes students with no submissions", async () => {
  vi.mocked(courseService.getCourseMembers).mockResolvedValue([student, { ...student, userId: "5", user: { ...student.user, name: "Sinh viên có điểm", code: "2210005" } }]);
  vi.mocked(gradingService.submissions).mockImplementation(async (id) => ({ items: id === 10 ? [{ studentId: 5, assignmentId: 10, status: "GRADED", score: 8.5 } as GradingSubmission] : [] }));
  render(<Roster courseId="1" assignmentIds={["10", "11"]} />);
  const graded = (await screen.findByText("8,5")).closest("tr")!;
  expect(within(graded).getByText("1/2")).toBeTruthy();
  const unsubmitted = screen.getByText(student.user.name).closest("tr")!;
  expect(within(unsubmitted).getByText("0/2")).toBeTruthy();
  expect(within(unsubmitted).getByText("2")).toBeTruthy();
});

it("keeps roster visible when submission statistics fail", async () => {
  vi.mocked(courseService.getCourseMembers).mockResolvedValue([student]);
  vi.mocked(gradingService.submissions).mockRejectedValue({ message: "Mất kết nối" });
  render(<Roster courseId="1" assignmentIds={["10"]} />);
  expect(await screen.findByText(student.user.name)).toBeTruthy();
  expect((await screen.findByRole("alert")).textContent).toContain("Mất kết nối");
  expect(screen.queryByText("0/1")).toBeNull();
});

it("reports a failed roster request instead of claiming the class is empty", async () => {
  vi.mocked(courseService.getCourseMembers).mockRejectedValue({ message: "Không có quyền" });
  render(<Roster courseId="1" assignmentIds={[]} />);
  expect((await screen.findByRole("alert")).textContent).toContain("Không có quyền");
  expect(screen.queryByText("Lớp chưa có sinh viên.")).toBeNull();
});
