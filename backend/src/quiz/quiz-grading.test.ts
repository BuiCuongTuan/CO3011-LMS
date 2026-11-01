import 'reflect-metadata';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ApiError } from '../common/api-error';
import { gradeQuiz } from './quiz-grading';
import { QuizQuestionRow } from './quiz.repository';

function questions(weights: string[]): QuizQuestionRow[] {
  return weights.flatMap((points, index) => [true, false].map((isCorrect, option) => ({
    questionId: String(index + 1), content: `Question ${index + 1}`, points, position: index + 1,
    optionId: String((index + 1) * 10 + option), optionContent: String(option), optionPosition: option + 1, isCorrect,
  })));
}

const failsWith = (status: number) => (error: unknown) => error instanceof ApiError && error.getStatus() === status;

test('quiz grading uses weights, gives zero for wrong/omitted answers, and saves only actual selections', () => {
  const rows = questions(['1.00', '2.00', '3.00']);
  const result = gradeQuiz(rows, { answers: [
    { questionId: 1, selectedOptionIds: [] }, { questionId: 2, selectedOptionIds: [20] },
  ] }, '10.00');
  assert.equal(result.score, 3.33);
  assert.deepEqual(result.selectedAnswers, [{ questionId: 2, selectedOptionId: 20 }]);
  assert.equal(gradeQuiz(rows, { answers: [] }, '10.00').score, 0);
  assert.equal(gradeQuiz(rows, { answers: [{ questionId: 1, selectedOptionIds: [11] }] }, '10.00').score, 0);
  assert.equal(gradeQuiz(rows, { answers: [1, 2, 3].map((id) => ({ questionId: id, selectedOptionIds: [id * 10] })) }, '10.00').score, 10);
});

test('quiz grading is decimal-exact and rounds half up once at the end', () => {
  assert.equal(gradeQuiz(questions(['5.00', '11.00']), {
    answers: [{ questionId: 1, selectedOptionIds: [10] }],
  }, '10.00').score, 3.13);
  assert.equal(gradeQuiz(questions(['0.10', '0.20']), {
    answers: [{ questionId: 1, selectedOptionIds: [10] }],
  }, '10.00').score, 3.33);
  assert.equal(gradeQuiz(questions(['0.10', '999.99']), {
    answers: [{ questionId: 2, selectedOptionIds: [20] }],
  }, '100.00').score, 99.99);
});

test('quiz grading rejects unknown questions, foreign options, duplicates and multiple selections', () => {
  const rows = questions(['1.00', '2.00']);
  const bad = [
    [{ questionId: 999, selectedOptionIds: [] }],
    [{ questionId: 1, selectedOptionIds: [20] }],
    [{ questionId: 1, selectedOptionIds: [10, 11] }],
    [{ questionId: 1, selectedOptionIds: [] }, { questionId: 1, selectedOptionIds: [10] }],
  ];
  for (const answers of bad) assert.throws(() => gradeQuiz(rows, { answers }, '10.00'), failsWith(400));
});

test('quiz grading rejects empty or malformed stored quiz configuration', () => {
  const valid = questions(['1.00']);
  const bad: QuizQuestionRow[][] = [
    [], [valid[0]], valid.map((row) => ({ ...row, isCorrect: false })),
    valid.map((row) => ({ ...row, isCorrect: true })),
    valid.map((row) => ({ ...row, points: '0.00' })),
    valid.map((row) => ({ ...row, points: '1.234' })),
    valid.map((row) => ({ ...row, points: '1000.00' })),
  ];
  for (const rows of bad) assert.throws(() => gradeQuiz(rows, { answers: [] }, '10.00'), failsWith(409));
  for (const maximum of ['0.00', '100.01', '1.001', 'NaN']) {
    assert.throws(() => gradeQuiz(valid, { answers: [] }, maximum), failsWith(409));
  }
});
