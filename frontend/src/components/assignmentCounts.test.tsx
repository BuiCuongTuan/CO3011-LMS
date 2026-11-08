import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { LectAssignRow } from "./cards";
import { toAssignment } from "../data/apiMappers";
import { subCounts } from "../data/helpers";
import type { AssignmentItem } from "../services/types";

vi.mock("../context/AppContext", () => ({ useApp: () => ({ go: vi.fn() }) }));
afterEach(cleanup);
const item: AssignmentItem = {
  id: "1", courseId: "1", title: "Bài tập thật", type: "FILE",
  deadlineAt: "2026-12-01T00:00:00Z", allowLate: true, maxScore: 10, isPublished: true,
};

it("shows the enrolled class size even when nobody has submitted", () => {
  render(<LectAssignRow assign={toAssignment({ ...item, submissionCount: { total: 6, submitted: 0, graded: 0, late: 0 } })} />);
  expect(screen.getByText(/Đã nộp 0\/6/)).toBeTruthy();
});

it("uses server counts for submitted, graded and late work without requiring submission tuples", () => {
  const assignment = toAssignment({ ...item, type: "QUIZ", submissionCount: { total: 6, submitted: 3, graded: 2, late: 1 } });
  expect(assignment.subs).toEqual([]);
  expect(subCounts(assignment)).toEqual({ total: 6, done: 3, graded: 2, waiting: 1, late: 1 });
  render(<LectAssignRow assign={assignment} />);
  expect(screen.getByText(/Đã nộp 3\/6/)).toBeTruthy();
  expect(screen.getByText("1 chờ chấm")).toBeTruthy();
});

it("keeps an actual empty class at zero and supports existing local submission data", () => {
  expect(subCounts(toAssignment({ ...item, submissionCount: { total: 0, submitted: 0, graded: 0 } })).total).toBe(0);
  const assignment = toAssignment(item);
  assignment.subs = [["Sinh viên", "2210001", "—", "none", null]];
  expect(subCounts(assignment)).toEqual({ total: 1, done: 0, graded: 0, waiting: 0, late: 0 });
});
