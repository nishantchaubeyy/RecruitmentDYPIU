# Implementation Prompt — Fix DYPIU Recruitment Portal

You are working in the `RecruitmentDYPIU` repo — a React 18 + TypeScript + Vite SPA whose entire data layer is the browser's `localStorage` via `src/services/storageService.ts` (there is no backend). A full audit is in `AUDIT_ISSUES.md`; read it first. Fix every issue below. Keep the existing visual design, Tailwind classes, and file structure — change logic and wiring, not the look. Work in phases, and after each phase run `npm run build` (which runs `tsc`) to confirm it compiles with zero type errors.

Do NOT introduce a backend, external auth, or new heavy dependencies. Simulate securely within the localStorage model, but make the behavior correct and consistent. Where something genuinely needs a server (real password hashing, real email, real file storage), keep the simulation but make it behave correctly and leave a short `// TODO(backend):` comment.

---

## Phase 1 — Authentication & access control (highest priority)

1. **Add password handling to the localStorage model.** Extend the stored user record with an optional `passwordHash` (a simple reversible/hash stub is fine for the prototype — add `// TODO(backend): replace with real hashing`). Seed the demo users in `src/data/mockData.ts` with known demo passwords so the existing 1-click demo buttons still work.
2. **Make `login(email, password)` actually validate.** In `src/context/AuthContext.tsx`, reject unknown emails and wrong passwords, and return a discriminated result (e.g. `{ ok: false, reason }`) instead of always `true`. Do NOT silently create admin accounts on failed login. Update `LoginPage`, `AdminLoginPage`, and `RegisterPage` to handle failure with a toast and no navigation.
3. **Registration must persist the real user.** `RegisterPage` currently drops the entered first/last name — create the user with the typed name, email, phone, and role `applicant`.
4. **Admin login must respect the email, not just the role dropdown.** Remove the `switchUserRole(selectedRole)` override in `AdminLoginPage.handleLogin`; the logged-in identity must come from the authenticated account, and the account's real role must match (reject if the selected role ≠ the account's role).
5. **Add a `ProtectedRoute` guard.** Create `src/components/common/ProtectedRoute.tsx` that checks the current user's auth state and role. Wrap `/applicant/*` (requires a logged-in `applicant`) and `/admin/*` (requires `super_admin | hr_admin | selection_committee`) in `src/App.tsx`. Unauthenticated users hitting a protected route redirect to the relevant login page (preserve intended destination for post-login redirect). `/admin/users` must remain super-admin-only.
6. **Fix the default user.** `StorageService.getCurrentUser()` must return an unauthenticated/guest state by default, NOT `INITIAL_USERS[0]` (Super Admin). Nothing should run as Super Admin without an explicit login.
7. **Gate the role-switcher.** The `RoleSwitcherBar` must only render when an env/build flag is on (e.g. `import.meta.env.VITE_SANDBOX_MODE === 'true'`), defaulting to hidden. Document the flag in the README.
8. **Make email verification real (within the model).** `VerifyEmailPage` must reject an incorrect/empty OTP. Generate a demo OTP at registration, store it, and validate against it (`// TODO(backend): send real email`). Block login/apply for unverified accounts, or clearly mark them unverified.

## Phase 2 — Cross-role data leakage

9. **Role-aware notifications.** Fix `NotificationsPage`, `ApplicantLayout`, and `AdminLayout` so applicants only see notifications addressed to them (`userId === currentUser.id`, or `recipientRole === 'applicant'`), and admins only see admin-targeted ones (`recipientRole` in the admin roles). The `userId: 'all'` HR digests must NOT reach applicants. Consider splitting the shared page or passing an `audience` prop.
10. **Remove the "show everyone's data" fallbacks.** In `MyApplicationsPage` and `DashboardPage`, when the current user has no applications, show an empty state — never fall back to all applications.
11. **Ownership checks on application detail.** `ApplicationDetailPage` (applicant side) must 404/deny if the application's `applicantId`/email doesn't match the current user.

## Phase 3 — Wire up the missing core features

12. **Interview scheduling UI.** Add a "Schedule Interview" flow (modal or page) that calls `StorageService.scheduleInterview(...)` — capturing date, time, mode, venue/link, and panel members — so it both creates the `Interview` record and moves the application to `Interview Scheduled`. Trigger it from `CandidateProfilePage` (when status is `Shortlisted`) and/or `InterviewsPage`. Remove the disconnected "Mark as Interview Scheduled" plain status button, or make it open this flow.
13. **Job editing.** Add an edit route (`/admin/jobs/:jobId/edit`), make `JobCreateEditPage` load an existing job when a `jobId` param is present and call `StorageService.updateJob` on save, and add an Edit button in `JobListPage` (the `Edit` icon is already imported).
14. **Reviewer assignment UI.** Add a control in `CandidateProfilePage` to assign a reviewer via `StorageService.assignReviewer(...)`.
15. **Job-create: make all list fields editable.** In `JobCreateEditPage`, add add/remove UI for `requirements`, `skills`, and `requiredDocuments` (mirror the existing responsibilities editor). Fix reference-number generation in `createJob` to be per-category and collision-safe (don't use `jobs.length + 1`).
16. **Persist Document Center + connect it to applications.** Store documents through `StorageService` (add document CRUD keyed by user), so uploads/deletes survive refresh. Make the apply wizards read the applicant's real documents from the Document Center instead of hard-coded arrays.
17. **Make Admin Settings and Reports export real.** Persist `AdminSettingsPage` values to `localStorage` and actually honor `autoCloseDeadlines` and `maxUploadSizeMB` where relevant. Implement real CSV export in `ReportsPage.handleExport` (reuse the CSV approach from `ApplicationsListPage`).

## Phase 4 — Application submission correctness

18. **Remove hard-coded PII defaults.** In `ApplyTeachingPage` and `ApplyNonTeachingPage`, start every field blank (or pre-fill ONLY from the authenticated user's own profile/documents). No "Rajesh Sharma"/"Amit Verma" defaults.
19. **Add per-step validation.** Block "Save & Continue" and final submit unless the current step's required fields are valid; show inline errors/toasts. Enforce the same on `CandidateProfilePage`'s status modal (the audit note must be non-empty) and anywhere else relying on inert `required` attributes on non-form `<div>`s.
20. **Non-Teaching wizard editable steps.** Make Skills, Certifications, and References add/edit/removable (wire up the unused `newSkill`/`newCert` state), and complete the Education step (year, score fields).
21. **Fix applicant identity + duplicate check.** Base `applicantId` and the duplicate check on the authenticated user consistently; don't attribute submissions to the Super Admin.
22. **Real draft auto-save** (persist to localStorage) or remove the "Draft Auto-saved" claim. Fix `ApplicationSuccessPage` so direct navigation without state doesn't show a fabricated receipt/broken track link.

## Phase 5 — Workflow, audit, analytics, deadlines

23. **Enforce the status state machine.** Make `updateApplicationStatus` validate against `getAllowedNextStatuses` and reject invalid transitions (update `ScreeningPage` bulk action accordingly).
24. **Stop mislogging logins.** In `storageService.setCurrentUser`, don't emit a `USER_LOGIN` audit event for profile updates or logout. Log `USER_LOGIN` only on genuine authentication, and add distinct `USER_LOGOUT` / `PROFILE_UPDATED` actions.
25. **Analytics accuracy.** In `ReportsPage`, compute funnel percentages from real counts (not hard-coded 100/85/45/25/12) and make the top metrics + position table respect the active filters. Guard the divide-by-zero in `AdminDashboardPage`'s institute chart.
26. **Compute "Closing Soon" / closed from the deadline** vs. today (with a small helper), instead of the static `isClosingSoon` flag; ensure `JobDetailsPage` disables applying for past-deadline jobs and the apply routes reject them.

## Phase 6 — Smaller fixes

27. `ProfilePage`: either persist all edited fields (extend the model) or remove fields/claims it can't save.
28. `UserManagementPage`: prevent a user from demoting/deactivating themselves and protect the last active super admin; keep `currentUser` in sync if an admin changes their own role.
29. Fix the Document Center progress bar overshoot (>100%).
30. Remove the dead `instituteFilter` in `ApplicationsListPage` or add its dropdown.
31. Make interview eval default scores consistent between initial state and `handleOpenEval`.

---

## Deliverables & acceptance criteria
- `npm run build` passes with no TypeScript errors after each phase.
- Manually verify: an unauthenticated user cannot reach `/admin/*` or `/applicant/*`; a logged-in applicant sees only their own applications, documents, and notifications; an HR admin can create AND edit a job, schedule an interview that then appears in the Interviews list and the candidate's timeline, and export a real CSV from Reports; wrong password / wrong OTP are rejected; the role-switcher is hidden unless the sandbox flag is set.
- Update `README.md` with the demo credentials and the `VITE_SANDBOX_MODE` flag.
- Provide a short summary of what changed per phase and note anything you intentionally left as a `// TODO(backend)` stub.

Do not mark a phase complete until its acceptance checks pass. Ask before deleting seed/demo data that other features depend on.
