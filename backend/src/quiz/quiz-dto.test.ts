import 'reflect-metadata';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ValidationPipe } from '@nestjs/common';
import { ReplaceQuizQuestionsDto } from './dto/replace-quiz-questions.dto';
import { SubmitQuizDto } from './dto/submit-quiz.dto';

const pipe = new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true });
const question = () => ({
  content: '  HTTP 201 là gì?  ',
  points: 1.25,
  options: [{ content: '  Created  ', isCorrect: true }, { content: 'Not Found', isCorrect: false }],
});

function replace(value: unknown): Promise<ReplaceQuizQuestionsDto> {
  return pipe.transform(value, { type: 'body', metatype: ReplaceQuizQuestionsDto });
}

function submit(value: unknown): Promise<SubmitQuizDto> {
  return pipe.transform(value, { type: 'body', metatype: SubmitQuizDto });
}

test('A8b accepts a single-correct question and trims text', async () => {
  const result = await replace({ questions: [question()] });
  assert.equal(result.questions[0].content, 'HTTP 201 là gì?');
  assert.equal(result.questions[0].options[0].content, 'Created');
  assert.equal(result.questions[0].points, 1.25);
});

test('A8b rejects malformed questions, ambiguous keys and invalid points', async () => {
  const cases: unknown[] = [
    {}, { questions: [] }, { questions: [null] }, { questions: [[]] },
    { questions: [{ ...question(), content: '   ' }] },
    { questions: [{ ...question(), position: 1 }] },
    { questions: [{ ...question(), options: [question().options[0]] }] },
    { questions: [{ ...question(), options: [{ content: 'A', isCorrect: false }, { content: 'B', isCorrect: false }] }] },
    { questions: [{ ...question(), options: [{ content: 'A', isCorrect: true }, { content: 'B', isCorrect: true }] }] },
    { questions: [{ ...question(), options: [null, []] }] },
    { questions: [{ ...question(), options: [{ content: 'A', isCorrect: 'true' }, question().options[1]] }] },
    { questions: [{ ...question(), options: [{ content: ' ', isCorrect: true }, question().options[1]] }] },
  ];
  for (const points of [0, -1, 0.09, 1000, 1.234, '1.25', null]) {
    cases.push({ questions: [{ ...question(), points }] });
  }
  for (const value of cases) await assert.rejects(replace(value), JSON.stringify(value));
});

test('A9b accepts empty answers and an unanswered question', async () => {
  assert.deepEqual((await submit({ answers: [] })).answers, []);
  const result = await submit({ answers: [
    { questionId: 1, selectedOptionIds: [] },
    { questionId: 2, selectedOptionIds: [3] },
  ] });
  assert.equal(result.answers.length, 2);
});

test('A9b rejects duplicate questions, multiple selections and unsafe IDs', async () => {
  const answer = { questionId: 1, selectedOptionIds: [2] };
  const cases: unknown[] = [
    {}, { answers: null }, { answers: [null] }, { answers: [[]] },
    { answers: [answer, answer] },
    { answers: [{ ...answer, selectedOptionIds: [2, 3] }] },
    { answers: [{ ...answer, selectedOptionIds: [2, 2] }] },
    { answers: [{ questionId: 1 }] },
  ];
  for (const id of [0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1, '2', null]) {
    cases.push({ answers: [{ ...answer, questionId: id }] });
    cases.push({ answers: [{ ...answer, selectedOptionIds: [id] }] });
  }
  for (const value of cases) await assert.rejects(submit(value), JSON.stringify(value));
});

test('A9b rejects client-supplied results and fields outside the contract', async () => {
  for (const field of ['score', 'studentId', 'attemptNo', 'status', 'submittedAt']) {
    await assert.rejects(submit({ answers: [], [field]: 1 }));
  }
  await assert.rejects(submit({ answers: [{ questionId: 1, selectedOptionIds: [2], isCorrect: true }] }));
});
