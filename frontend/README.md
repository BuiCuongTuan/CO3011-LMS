# HCMUT Learn frontend

React + TypeScript + Vite. A6 (accounts/RBAC) and A10 (grading/student feedback) use the NestJS API and PostgreSQL. Login uses the real A5 OTP flow; there is no demo OTP or role selector.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open http://localhost:5173. Start the backend on port 3000; Vite proxies `/api` to it. Set `VITE_API_BASE_URL` only when a different API origin is needed. Both origins must use the same hostname/site for the SameSite cookie.

```powershell
npm.cmd test
npm.cmd run build
```

See [A6/A10 setup and demo guide](../docs/A6-A10-huong-dan.md) for database migrations, seeded accounts, sample submissions and test instructions. OTP is printed in the backend terminal when `MAIL_DRIVER=console` in development.

A6 screens: `/admin`, `/admin/users`, `/admin/permissions`.
A10 screens: `/lecturer/grading`, `/student/grades`.

Other course, submission, notification and aggregate gradebook screens remain mockups for modules not yet implemented. Their data is kept in React state and does not write to the database. The app displays a notice distinguishing these screens from the connected modules.

Frontend tests use React Testing Library/jsdom with mocked services. Backend integration tests run against real PostgreSQL in an isolated schema.
