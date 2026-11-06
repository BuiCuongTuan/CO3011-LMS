import { ApiError } from '../common/api-error';
import { SubmitQuizDto } from './dto/submit-quiz.dto';
import { QuizQuestionRow } from './quiz.repository';

export interface SelectedQuizAnswer {
  questionId: number;
  selectedOptionId: number;
}

function invalidQuiz(): never {
  throw new ApiError(409, 'CONFLICT', 'Cấu hình đề hoặc điểm trắc nghiệm không hợp lệ.');
}

// PostgreSQL NUMERIC values stay decimal strings until converted to integer hundredths.
function hundredths(value: string, minimum: bigint, maximum: bigint): bigint {
  if (!/^\d+(?:\.\d{1,2})?$/.test(value)) return invalidQuiz();
  const [whole, fraction = ''] = value.split('.');
  const result = BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0'));
  if (result < minimum || result > maximum) return invalidQuiz();
  return result;
}

export function gradeQuiz(rows: QuizQuestionRow[], input: SubmitQuizDto, maxScore: string): {
  score: number; selectedAnswers: SelectedQuizAnswer[];
} {
  const maximum = hundredths(maxScore, 100n, 10000n);
  const questions = new Map<number, { points: bigint; options: Map<number, boolean> }>();
  for (const row of rows) {
    const id = Number(row.questionId);
    if (!Number.isSafeInteger(id) || id <= 0) return invalidQuiz();
    let question = questions.get(id);
    if (!question) {
      question = { points: hundredths(row.points, 10n, 99999n), options: new Map() };
      questions.set(id, question);
    }
    if (row.optionId !== null) {
      const optionId = Number(row.optionId);
      if (!Number.isSafeInteger(optionId) || optionId <= 0 || typeof row.isCorrect !== 'boolean') return invalidQuiz();
      question.options.set(optionId, row.isCorrect);
    }
  }
  if (!questions.size) return invalidQuiz();
  let total = 0n;
  for (const question of questions.values()) {
    if (question.options.size < 2 || [...question.options.values()].filter(Boolean).length !== 1) return invalidQuiz();
    total += question.points;
  }
  let correct = 0n;
  const seen = new Set<number>();
  const selectedAnswers: SelectedQuizAnswer[] = [];
  for (const [index, answer] of input.answers.entries()) {
    const question = questions.get(answer.questionId);
    if (!question || seen.has(answer.questionId) || answer.selectedOptionIds.length > 1) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Câu trả lời không thuộc đề hoặc bị trùng.', [
        { field: `answers[${index}].questionId`, message: 'Mỗi câu trong đề chỉ được xuất hiện một lần.' },
      ]);
    }
    seen.add(answer.questionId);
    if (!answer.selectedOptionIds.length) continue;
    const selected = answer.selectedOptionIds[0];
    if (!question.options.has(selected)) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'Lựa chọn không thuộc câu hỏi.', [
        { field: `answers[${index}].selectedOptionIds`, message: 'Lựa chọn phải thuộc đúng câu hỏi.' },
      ]);
    }
    if (question.options.get(selected)) correct += question.points;
    selectedAnswers.push({ questionId: answer.questionId, selectedOptionId: selected });
  }
  const numerator = maximum * correct;
  const rounded = (2n * numerator + total) / (2n * total);
  return { score: Number(rounded) / 100, selectedAnswers };
}
