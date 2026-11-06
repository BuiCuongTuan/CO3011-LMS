// Public student responses deliberately have no isCorrect field.
export interface StudentQuizOption {
  id: number;
  content: string;
  position: number;
}

export interface StaffQuizOption extends StudentQuizOption {
  isCorrect: boolean;
}

export interface QuizQuestion<TOption extends StudentQuizOption = StudentQuizOption> {
  id: number;
  content: string;
  points: number;
  position: number;
  options: TOption[];
}

export interface QuizQuestionsResponse<TOption extends StudentQuizOption = StudentQuizOption> {
  items: QuizQuestion<TOption>[];
}

// A9b result only; does not replace the shared Submission contract used by A9a/A10.
export interface QuizSubmissionHistoryItem {
  id: number;
  assignmentId: number;
  studentId: number;
  attemptNo: number;
  status: 'SUBMITTED' | 'GRADED';
  isLate: boolean;
  submittedAt: string;
  score: number | null;
  gradedAt: string | null;
  gradedBy: number | null;
  file: null;
  note: string | null;
  feedback: string | null;
}

export interface QuizSubmissionResult extends QuizSubmissionHistoryItem {
  status: 'GRADED';
  score: number;
  gradedAt: string;
  gradedBy: null;
  note: null;
  feedback: null;
}
