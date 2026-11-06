import assert from 'node:assert/strict';

export async function smokeDemo(base) {
  const request = async (path, cookie, body, method = body === undefined ? 'GET' : 'POST') => fetch(base + path, {
    method, headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }), signal: AbortSignal.timeout(15000),
  });
  const login = async (email) => {
    const result = await request('/auth/verify-otp', undefined, { email, code: '123456' });
    assert.equal(result.status, 200);
    assert.equal((await result.json()).user.email, email);
    return result.headers.get('set-cookie').match(/quiz_demo_session=[^;]+/)[0];
  };
  assert.equal((await request('/assignments/2/questions')).status, 401);
  const lecturer = await login('gv.tam@hcmut.edu.vn');
  const student = await login('cuong.bui@hcmut.edu.vn');
  const admin = await login('admin@hcmut.edu.vn');
  const outside = await login('outsider@hcmut.edu.vn');
  const courses = await request('/courses?page=1&pageSize=20', lecturer);
  assert.equal(courses.headers.get('x-quiz-test-fixture'), 'A5/A7/A8a');
  const course = (await courses.json()).items[0];
  assert.equal(typeof course.createdAt, 'string');
  const courseId = course.id;
  const assignments = await (await request(`/courses/${courseId}/assignments`, lecturer)).json();
  assert.ok(assignments.items.some((item) => item.type === 'QUIZ'));
  assert.ok(assignments.items.some((item) => item.type === 'FILE'));
  const metadata = { type: 'QUIZ', title: 'Quiz tạo mới smoke', description: 'Tạo → soạn → công bố → nộp',
    deadlineAt: new Date(Date.now() + 86400000).toISOString(), maxScore: 10, allowLate: false };
  const createPath = `/courses/${courseId}/assignments`;
  assert.equal((await request(createPath, student, metadata)).status, 403);
  assert.equal((await request(createPath, lecturer, { ...metadata, maxScore: 0 })).status, 400);
  assert.equal((await request(createPath, lecturer, { ...metadata, deadlineAt: 'bad-date' })).status, 400);
  assert.equal((await request(createPath, lecturer, { ...metadata, type: 'FILE' })).status, 409);
  const created = await request(createPath, lecturer, metadata);
  assert.equal(created.status, 201); assert.equal(created.headers.get('x-quiz-test-fixture'), 'A5/A7/A8a');
  const quiz = await created.json(); assert.equal(quiz.type, 'QUIZ'); assert.equal(quiz.publishedAt, null);
  assert.equal((await request(`/assignments/${quiz.id}`, student)).status, 404);
  assert.equal((await request(`/assignments/${quiz.id}/questions`, student)).status, 404);
  assert.ok(!(await (await request(createPath, student)).json()).items.some((item) => item.id === quiz.id));
  assert.equal((await request(`/assignments/${quiz.id}/publish`, lecturer, {})).status, 409);
  const questions = [1, 2, 3].map((points) => ({ content: `Câu ${points}`, points, options: [
    { content: 'Đáp án A', isCorrect: true }, { content: 'Đáp án B', isCorrect: false },
  ] }));
  const path = `/assignments/${quiz.id}`;
  const saved = await request(path + '/questions', lecturer, { questions }, 'PUT');
  assert.equal(saved.status, 200); assert.equal(saved.headers.get('x-quiz-test-fixture'), null);
  assert.equal((await request(path + '/questions', admin)).status, 200);
  assert.equal((await request(path + '/questions', outside)).status, 404);
  assert.equal((await request(path + '/publish', student, {})).status, 403);
  const published = await request(path + '/publish', lecturer, {});
  assert.equal(published.status, 200); assert.equal(published.headers.get('x-quiz-test-fixture'), 'A5/A7/A8a');
  const publication = await published.json(); assert.ok(publication.publishedAt);
  assert.equal((await (await request(path + '/publish', lecturer, {})).json()).publishedAt, publication.publishedAt);
  assert.equal((await request(path, student)).status, 200);
  assert.ok((await (await request(createPath, student)).json()).items.some((item) => item.id === quiz.id));
  assert.equal((await request(path + '/questions', student, { questions }, 'PUT')).status, 403);
  assert.equal((await request(path + '/submissions', lecturer, { answers: [] })).status, 403);
  const view = await (await request(path + '/questions', student)).json();
  assert.ok(view.items.every((q) => q.options.every((o) => !('isCorrect' in o))));
  const submitted = await request(path + '/submissions', student, { answers: [{ questionId: view.items[1].id, selectedOptionIds: [view.items[1].options[0].id] }] });
  assert.equal(submitted.status, 201); assert.equal(submitted.headers.get('x-quiz-test-fixture'), null);
  const result = await submitted.json(); assert.equal(result.score, 3.33); assert.equal(result.status, 'GRADED');
  assert.equal((await (await request(path + '/submissions/me', student)).json()).items[0].id, result.id);
  assert.equal((await request(path + '/questions', lecturer, { questions }, 'PUT')).status, 409);
  assert.deepEqual((await (await request('/courses', outside)).json()).items, []);
  console.log('PASS quiz demo: create draft → real questions → publish → student submits; metadata fixtures only, real guards/grading 3.33/history/edit lock; student cannot see drafts or publish.');
}
