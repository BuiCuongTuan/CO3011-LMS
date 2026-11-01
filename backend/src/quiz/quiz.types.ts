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
export interface QuizSubmissionResult {
  id: number;
  assignmentId: number;
  studentId: number;
  attemptNo: number;
  status: 'GRADED';
  isLate: boolean;
  submittedAt: string;
  score: number;
  gradedAt: string;
  gradedBy: null;
  file: null;
  note: null;
  feedback: null;
}
