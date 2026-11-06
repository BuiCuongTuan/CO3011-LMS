// Loaded only by the disposable demo server, never by AppModule.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { JwtService } = require('@nestjs/jwt');
const cookieName = 'quiz_demo_session';
const accounts = new Set(['admin@hcmut.edu.vn', 'gv.tam@hcmut.edu.vn', 'cuong.bui@hcmut.edu.vn', 'outsider@hcmut.edu.vn']);

export function registerDemoFixtures(app, pool, secret) {
  const jwt = new JwtService({ secret });
  app.use(require('express').json());
  app.use(async (req, res, next) => {
    // Keep the demo cookie separate from A5's normal lms_token cookie.
    delete req.cookies.lms_token;
    if (req.cookies[cookieName]) req.cookies.lms_token = req.cookies[cookieName];
    const path = new URL(req.originalUrl, 'http://127.0.0.1').pathname;
    const courseList = path === '/api/v1/courses' && req.method === 'GET';
    const assignmentList = req.method === 'GET' && path.match(/^\/api\/v1\/courses\/(\d+)\/assignments$/);
    const create = req.method === 'POST' && path.match(/^\/api\/v1\/courses\/(\d+)\/assignments$/);
    const publish = req.method === 'POST' && path.match(/^\/api\/v1\/assignments\/(\d+)\/publish$/);
    const detail = req.method === 'GET' && path.match(/^\/api\/v1\/assignments\/(\d+)$/);
    const session = ['/api/v1/auth/request-otp', '/api/v1/auth/verify-otp', '/api/v1/auth/logout', '/api/v1/auth/me'].includes(path);
    if (!courseList && !assignmentList && !create && !publish && !detail && !session) return next();
    res.setHeader('X-Quiz-Test-Fixture', 'A5/A7/A8a');
    const fail = (status, code, message) => res.status(status).json({ error: { code, message } });
    try {
      if (path === '/api/v1/auth/request-otp' && req.method === 'POST') {
        return res.status(202).json({ message: 'Dùng mã OTP mẫu 123456 cho tài khoản demo.' });
      }
      if (path === '/api/v1/auth/verify-otp' && req.method === 'POST') {
        if (!accounts.has(req.body?.email) || req.body?.code !== '123456') return fail(401, 'UNAUTHORIZED', 'Tài khoản hoặc mã test không hợp lệ.');
        const { rows } = await pool.query('SELECT id,email,full_name AS "fullName",student_code AS "studentCode",role,status FROM users WHERE email=$1', [req.body.email]);
        const user = { ...rows[0], id: Number(rows[0].id) };
        res.cookie(cookieName, jwt.sign({ userId: user.id }, { expiresIn: '2h' }), { httpOnly: true, sameSite: 'lax', path: '/api/v1' });
        return res.json({ user });
      }
      if (path === '/api/v1/auth/logout' && req.method === 'POST') {
        res.clearCookie(cookieName, { path: '/api/v1' }); return res.status(204).end();
      }
      let userId;
      try { userId = (await jwt.verifyAsync(req.cookies[cookieName])).userId; }
      catch { return fail(401, 'UNAUTHORIZED', 'Chọn tài khoản test để tiếp tục.'); }
      const { rows: users } = await pool.query('SELECT id,email,full_name AS "fullName",student_code AS "studentCode",role,status FROM users WHERE id=$1', [userId]);
      const user = users[0];
      if (!user || user.status !== 'ACTIVE') return fail(401, 'UNAUTHORIZED', 'Tài khoản test không hoạt động.');
      if (path === '/api/v1/auth/me' && req.method === 'GET') return res.json({ user: { ...user, id: Number(user.id) } });
      const visible = async (id, connection = pool) => user.role === 'ADMIN' || (await connection.query(
        'SELECT 1 FROM course_members WHERE course_id=$1 AND user_id=$2 AND member_role::text=$3', [id, user.id, user.role],
      )).rowCount > 0;
      if (courseList) {
        const page = Math.max(1, Number(req.query.page) || 1);
        const pageSize = Math.max(1, Math.min(100, Number(req.query.pageSize) || 20));
        const { rows } = await pool.query(`SELECT c.id,c.code,c.name,c.semester,c.description,c.created_at AS "createdAt" FROM courses c WHERE $2::text='ADMIN'
          OR EXISTS(SELECT 1 FROM course_members m WHERE m.course_id=c.id AND m.user_id=$1 AND m.member_role::text=$2) ORDER BY c.id`, [user.id, user.role]);
        return res.json({ items: rows.slice((page - 1) * pageSize, page * pageSize).map((row) => ({ ...row, id: Number(row.id) })), page, pageSize, total: rows.length });
      }
      const fields = `id,course_id AS "courseId",title,type,description,deadline_at AS "deadlineAt",allow_late AS "allowLate",max_score AS "maxScore",published_at AS "publishedAt",created_at AS "createdAt"`;
      const map = (row) => ({ ...row, id: Number(row.id), courseId: Number(row.courseId), maxScore: Number(row.maxScore) });
      // A8a test dependency only: metadata creation/publication is simulated here.
      // Questions and submissions still go to the real application controllers.
      if (create) {
        if (!['ADMIN', 'LECTURER'].includes(user.role)) return fail(403, 'FORBIDDEN', 'Không có quyền tạo bài tập.');
        if (!await visible(create[1]) || !(await pool.query('SELECT 1 FROM courses WHERE id=$1', [create[1]])).rowCount) return fail(404, 'NOT_FOUND', 'Không tìm thấy môn học.');
        const input = req.body;
        if (!input || typeof input !== 'object' || Array.isArray(input) ||
            Object.keys(input).some((key) => !['title', 'description', 'type', 'deadlineAt', 'allowLate', 'maxScore'].includes(key))) {
          return fail(400, 'VALIDATION_ERROR', 'Thông tin quiz không hợp lệ.');
        }
        if (input.type !== 'QUIZ') return fail(409, 'CONFLICT', 'Fixture chỉ hỗ trợ tạo QUIZ.');
        const maxScore = input.maxScore === undefined ? 10 : input.maxScore;
        const allowLate = input.allowLate === undefined ? false : input.allowLate;
        if (typeof input.title !== 'string' || !input.title.trim() || input.title.trim().length > 255 ||
            (input.description !== undefined && input.description !== null && typeof input.description !== 'string') ||
            typeof input.deadlineAt !== 'string' || !Number.isFinite(Date.parse(input.deadlineAt)) ||
            typeof allowLate !== 'boolean' || typeof maxScore !== 'number' || !Number.isFinite(maxScore) ||
            maxScore < 1 || maxScore > 100 || Math.abs(maxScore * 100 - Math.round(maxScore * 100)) > 0.000001) {
          return fail(400, 'VALIDATION_ERROR', 'Tên, hạn nộp hoặc điểm quiz không hợp lệ.');
        }
        const { rows } = await pool.query(`INSERT INTO assignments (course_id,title,description,type,deadline_at,allow_late,max_score)
          VALUES ($1,$2,$3,'QUIZ',$4,$5,$6) RETURNING ${fields}`,
          [create[1], input.title.trim(), input.description?.trim() || null, input.deadlineAt, allowLate, maxScore]);
        return res.status(201).json({ ...map(rows[0]), attachments: [] });
      }
      if (publish) {
        if (!['ADMIN', 'LECTURER'].includes(user.role)) return fail(403, 'FORBIDDEN', 'Không có quyền công bố bài tập.');
        const client = await pool.connect();
        try {
          await client.query('BEGIN');
          const reject = async (status, code, message) => { await client.query('ROLLBACK'); return fail(status, code, message); };
          const { rows } = await client.query(`SELECT ${fields} FROM assignments WHERE id=$1 FOR UPDATE`, [publish[1]]);
          const row = rows[0];
          if (!row || !await visible(row.courseId, client)) return await reject(404, 'NOT_FOUND', 'Không tìm thấy bài tập.');
          if (row.type !== 'QUIZ') return await reject(409, 'CONFLICT', 'Fixture chỉ hỗ trợ công bố QUIZ.');
          const { rows: questions } = await client.query(`SELECT q.id, COUNT(o.id)::int AS choices,
            COUNT(o.id) FILTER (WHERE o.is_correct)::int AS correct FROM quiz_questions q
            LEFT JOIN quiz_options o ON o.question_id=q.id WHERE q.assignment_id=$1 GROUP BY q.id`, [publish[1]]);
          if (!questions.length || questions.some((q) => q.choices < 2 || q.correct !== 1)) {
            return await reject(409, 'CONFLICT', 'Hãy lưu bộ câu hỏi hợp lệ trước khi công bố.');
          }
          const updated = await client.query(`UPDATE assignments SET published_at=COALESCE(published_at,clock_timestamp()) WHERE id=$1 RETURNING ${fields}`, [publish[1]]);
          await client.query('COMMIT');
          return res.json({ ...map(updated.rows[0]), attachments: [] });
        } catch (error) { await client.query('ROLLBACK'); throw error; }
        finally { client.release(); }
      }
      if (assignmentList) {
        if (!await visible(assignmentList[1])) return fail(404, 'NOT_FOUND', 'Không tìm thấy môn học.');
        const { rows } = await pool.query(`SELECT ${fields} FROM assignments WHERE course_id=$1 AND ($2::text<>'STUDENT' OR published_at IS NOT NULL) ORDER BY id`, [assignmentList[1], user.role]);
        return res.json({ items: rows.map(map) });
      }
      if (detail) {
        const { rows } = await pool.query(`SELECT ${fields} FROM assignments WHERE id=$1`, [detail[1]]);
        const row = rows[0];
        if (!row || !await visible(row.courseId) || (user.role === 'STUDENT' && !row.publishedAt)) return fail(404, 'NOT_FOUND', 'Không tìm thấy bài tập.');
        return res.json({ ...map(row), attachments: [] });
      }
      return next();
    } catch (error) { console.error('Demo fixture:', error.message); return fail(500, 'INTERNAL_ERROR', 'Fixture test gặp lỗi.'); }
  });
}
