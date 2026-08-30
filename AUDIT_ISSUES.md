# DYPIU Recruitment Portal — Logic & Wiring Audit

**Date:** 2026-08-30
**Scope:** Full source scan of `src/` (routing, auth, storage service, data model, all pages and shared components).
**Nature of the app:** A React + TypeScript + Vite single-page app. **There is no backend.** All data lives in the browser's `localStorage` (see `src/services/storageService.ts`). Everything below is evaluated against the app's own stated intent (a real, automated recruitment portal handling candidate PII).

Severity legend: 🔴 Critical · 🟠 High · 🟡 Medium · ⚪ Low/Cosmetic

---

## 1. Authentication & Access Control (🔴 Critical)

### 1.1 There is no real authentication — passwords are never checked
- `LoginPage` (`src/pages/applicant/LoginPage.tsx:26`) and `AdminLoginPage` (`src/pages/admin/AdminLoginPage.tsx:27`) call `login(email, role)` and **never validate the password field at all**. Any email + any password (or the pre-filled demo password) logs in.
- `AuthContext.login()` (`src/context/AuthContext.tsx:39-58`) looks the user up by email and, **if not found, silently creates a brand-new user with whatever role was requested**. So typing any address on the admin page creates/ō grants an admin account.
- **Impact:** Anyone can sign in as Super Administrator and read/modify every candidate's PII. For a portal that repeatedly advertises "DPDP Act 2023" compliance, this is the headline defect.

### 1.2 No route is protected
- In `src/App.tsx:80-108`, the `/applicant/*` and `/admin/*` route trees render `ApplicantLayout` / `AdminLayout` directly. **Neither layout checks whether anyone is logged in or what their role is.** Navigating straight to `/admin/dashboard` or `/admin/users` works with no gate.
- There is no `ProtectedRoute`/guard component anywhere.

### 1.3 The role switcher makes privilege escalation a single click
- `RoleSwitcherBar` (`src/components/common/RoleSwitcherBar.tsx`) is rendered in **all three layouts** (public, applicant, admin) and lets anyone instantly become `super_admin`. It's labelled a "Recruitment Sandbox," but it ships in the same build as the real portal with no environment flag gating it.

### 1.4 Default (logged-out) user is the Super Admin
- `StorageService.getCurrentUser()` (`src/services/storageService.ts:68-77`) returns `INITIAL_USERS[0]` — the Super Admin — as the default. So a fresh visitor who never logs in is already operating as Super Admin, and any application they submit is attributed to `usr-admin-1` (see §4.1).

### 1.5 Admin login: the role dropdown overrides the email identity
- `AdminLoginPage.handleLogin` (`:27-31`) calls `login(email, selectedRole)` **and then** `switchUserRole(selectedRole)`. `switchUserRole` (`AuthContext.tsx:26-37`) replaces the current user with the seed user for that role, **ignoring the email typed**. Result: type `hr@dypiu.ac.in` but pick "Super Administrator" → you are logged in as Dr. Suresh Patil, Super Admin. The email field is effectively meaningless.

### 1.6 Email verification and CAPTCHA are cosmetic / bypassable
- `VerifyEmailPage.handleVerify` (`src/pages/applicant/VerifyEmailPage.tsx:27-31`) accepts **any** OTP (even all-blank) and navigates to the dashboard.
- `RegisterPage` validates a CAPTCHA client-side only, then discards the entered **first/last name** — `login(email,...)` derives the name from the email instead (`AuthContext.tsx:46`). The name the user typed is lost.

---

## 2. Cross-Role Data Leakage (🔴 / 🟠)

### 2.1 Applicants see HR-only notifications 🔴
- HR digest notifications are created with `userId: 'all'` (`storageService.ts:236-243`, and seeds `mockData.ts:872-893`).
- `ApplicantLayout` (`src/layouts/ApplicantLayout.tsx:29-31`) and `NotificationsPage` (`src/pages/applicant/NotificationsPage.tsx:27-29`) both include `n.userId === 'all'`, so an **applicant sees internal HR messages** like "New Candidate Submission — X applied for Y" and "Vacancy Deadline Alert." This leaks other candidates' names and internal ops info.

### 2.2 The Notifications page is shared by both portals with a role-blind filter 🟠
- `NotificationsPage` is mounted at **both** `/applicant/notifications` and `/admin/notifications` (`App.tsx:88, 104`) but filters with `userId === currentUser.id || userId === 'all' || recipientRole === 'applicant'` (`NotificationsPage.tsx:27-29`). It never keys off the current portal/role, so admins see applicant-directed notifications and vice-versa.

### 2.3 "My Applications" / applicant dashboard fall back to showing *everyone's* data 🔴
- `MyApplicationsPage` (`src/pages/applicant/MyApplicationsPage.tsx:24-28`): if the current user has no applications, it does `setApplications(... : all)` — i.e. **displays every candidate's application** (full names, refs, departments).
- `DashboardPage` (`src/pages/applicant/DashboardPage.tsx:29-34`) does the same, slicing the first 3 of *all* applications.
- Because the default user is Super Admin (§1.4) and most visitors have zero applications, the common case is "show me strangers' applications."

### 2.4 Application detail has no ownership check 🟠
- `ApplicationDetailPage` (`src/pages/applicant/ApplicationDetailPage.tsx:28-33`) loads any application by URL id with no check that it belongs to the current user. `/applicant/applications/app-2026-002` shows another candidate's full dossier.

---

## 3. Unwired / Dead Features (🟠 — core functionality that exists in the service but no UI reaches it)

### 3.1 You cannot schedule an interview
- `StorageService.scheduleInterview()` (`storageService.ts:392-427`) — which is the only path that creates an `Interview` record **and** moves the application to "Interview Scheduled" — **is never called from any component** (verified by grep).
- `InterviewsPage` (`src/pages/admin/InterviewsPage.tsx`) only *lists* interviews and lets you evaluate the one seeded record; it has no "Schedule Interview" form.
- In `CandidateProfilePage`, clicking "Mark as Interview Scheduled" only calls `updateApplicationStatus` (`CandidateProfilePage.tsx:73-87`); it sets the status string but **creates no Interview**, so the interview never appears on `InterviewsPage`. Date/time/panel/venue can never be captured through the UI.

### 3.2 You cannot edit a job — only create
- The route table has `/admin/jobs/create` but **no edit route** (`App.tsx:97-98`). `JobCreateEditPage` is create-only (all state starts blank/default; no `jobId` param, no load).
- `JobListPage` imports the `Edit` icon (`JobListPage.tsx:16`) but **renders no edit button**. `StorageService.updateJob` is only used for the status toggle. So a published vacancy's details can never be corrected.

### 3.3 "Assign reviewer" is unreachable
- `StorageService.assignReviewer()` (`storageService.ts:365-385`) is never called anywhere. The Applications list header claims you can "assign scrutiny committee members," but there is no control to do so.

### 3.4 Job Create: requirements, skills, and required-documents can't be edited
- In `JobCreateEditPage`, `requirements`/`newReq` and `skills`/`newSkill` state exist (`:47-53`) but **only `responsibilities` has an add/remove UI** (`:306-344`). `requiredDocuments` is rendered as static chips (`:366-374`). Every created job therefore ships with the same hard-coded default requirements, skills, and document list.

### 3.5 Document Center is disconnected from applications, and doesn't persist
- `DocumentCenterPage` (`src/pages/applicant/DocumentCenterPage.tsx:21`) keeps documents in local `useState` only — **never written to `StorageService`** — so uploads/deletes vanish on refresh or navigation.
- The apply wizards (`ApplyTeachingPage`, `ApplyNonTeachingPage`) hard-code their own document arrays and **do not read from the Document Center**, so the advertised "store once, one-click attach" flow is not wired.

### 3.6 Reports export buttons are fake
- `ReportsPage.handleExport` (`src/pages/admin/ReportsPage.tsx:48-53`) just fires a toast "downloaded successfully" — no file is produced. (The separate CSV export on `ApplicationsListPage` *is* real.)

### 3.7 Admin Settings does nothing
- `AdminSettingsPage` (`src/pages/admin/AdminSettingsPage.tsx`) holds all settings in local state and `handleSave` only toasts. Nothing is persisted, and the toggles (`autoCloseDeadlines`, `maxUploadSizeMB`, retention) have no effect anywhere despite "Settings apply university-wide."

---

## 4. Application Submission Logic (🟠 / 🟡)

### 4.1 Apply forms are pre-filled with a real person's data
- `ApplyTeachingPage` (`:39-168`) and `ApplyNonTeachingPage` (`:34-120`) initialise every field with hard-coded dummy content — "Rajesh Sharma" / "Amit Verma," their addresses, phones, DOBs, publications, and references. A careless applicant will submit **someone else's personal data**. This is both a data-integrity and a privacy problem.

### 4.2 The multi-step wizards perform no validation
- `handleNext` in both wizards (`ApplyTeachingPage.tsx:214-219`, `ApplyNonTeachingPage.tsx:155-160`) just increments the step. The `required` attributes on inputs are inert because the steps are `<div>`s, not a submitted `<form>`. A user can click straight to "Submit" with empty/garbage data. Only the final declaration checkbox and a duplicate-email check are enforced.

### 4.3 Non-Teaching wizard: several steps are read-only
- Skills (Step 4, `:465-478`), Certifications (Step 5, `:482-495`), and References (Step 6, `:499-511`) only *display* the hard-coded chips — there is **no input to add/edit/remove** them. `newSkill`/`newCert` state is declared but never used. Education (Step 2) omits year-of-passing and score fields. A non-teaching applicant literally cannot enter their own skills, certs, or referees; they submit Amit Verma's.

### 4.4 Duplicate detection & applicant identity can be wrong
- Duplicate check keys on `personalDetails.email` (`checkDuplicate`, `storageService.ts:177-180`), but `applicantId` is set to `currentUser.id` (`ApplyTeachingPage.tsx:246`). When not logged in, `currentUser` is the Super Admin, so submissions are attributed to `usr-admin-1` and the duplicate check runs against `admin@dypiu.ac.in`.

### 4.5 "Auto-save draft" is fake
- The "Draft Auto-saved at HH:MM" indicator only updates a timestamp on a timer (`ApplyTeachingPage.tsx:183-188`); nothing is actually saved. If the user leaves, all progress is lost.

### 4.6 Direct-navigation success page shows a fabricated receipt
- `ApplicationSuccessPage` (`src/pages/applicant/ApplicationSuccessPage.tsx:24-31`) falls back to a hard-coded `APP-2026-000124` receipt when visited without navigation state, and its "Track" link points at `app-sample`, which 404s in `ApplicationDetailPage`.

---

## 5. Status Workflow & Audit (🟡)

### 5.1 Status transitions aren't actually enforced
- `getAllowedNextStatuses` (`storageService.ts:259-274`) is used to render buttons in `CandidateProfilePage`, but `updateApplicationStatus` itself (`:276-332`) performs **no validation**. `ScreeningPage`'s bulk action (`ScreeningPage.tsx:32-44`) calls it directly, so invalid jumps are possible programmatically and there's no single source of truth guarding the state machine.

### 5.2 Required "audit note" isn't required
- The status-change modal marks the note textarea `required` (`CandidateProfilePage.tsx:407-415`), but the confirm button is a plain `onClick` (`:438-444`), not a form submit — so status changes can be committed with an empty audit justification. Same inert-`required` pattern as §4.2.

### 5.3 Every profile edit and logout is logged as a "USER_LOGIN"
- `setCurrentUser` unconditionally writes a `USER_LOGIN` audit entry (`storageService.ts:79-90`). But `setCurrentUser` is also called by `updateCurrentUser` (profile save) and `logout` (`AuthContext.tsx:69, 76`). So saving your profile or signing out records a spurious "User logged in" event, and logging out records a login for the *guest* user. The audit trail — a headline DPDP feature — is polluted.

### 5.4 Reference-number generation can collide / mislabel
- `createJob` builds the number from `jobs.length + 1` with a `T`/`NT` prefix (`storageService.ts:104-105`). The counter is global, not per-category, so the first Non-Teaching job created can become `NT-09`; and because deletion isn't possible but duplication is, `length+1` can repeat an existing suffix.

---

## 6. Analytics & Dashboard Accuracy (🟡)

### 6.1 Reports "conversion funnel" percentages are hard-coded
- `ReportsPage` funnel bars use literal `pct: 100/85/45/25/12` (`ReportsPage.tsx:163-168`). The bar widths and the "%"" shown are fixed regardless of the real numbers, so the funnel always tells the same story.

### 6.2 Reports top metrics ignore the filters
- `totalVacancies` is `jobs.length` unconditionally and the position-wise table iterates unfiltered `jobs`/`applications` (`ReportsPage.tsx:40, 207-209`), while the KPI cards use `filteredApplications`. Selecting an institute/category gives an internally inconsistent report.

### 6.3 "Closing Soon" is a static flag, not a computed deadline
- Both dashboards and `JobDetailsPage` rely on the seeded `job.isClosingSoon` boolean (`AdminDashboardPage.tsx:41`, `JobDetailsPage.tsx:114`, `301`) rather than comparing `deadline` to today. Newly created jobs never set it, and jobs whose deadline is actually near aren't flagged.

### 6.4 Divide-by-zero in the institute chart
- `AdminDashboardPage` computes bar width as `count / totalApplications * 100` (`:262`) with no guard; with zero applications this yields `NaN%`.

---

## 7. Deadline Enforcement (🟠)

- The system claims applications close automatically at the deadline (`JobCreateEditPage.tsx:360-362`, `AdminSettingsPage.tsx:85-88`), but **nothing implements it.** `JobDetailsPage` computes `isClosed` purely from `job.status` (`:56`), not from the date, so a `Published` job whose deadline has passed still shows "Apply for this Position." (e.g. seed job `job-105`, deadline 2026-08-30 = today, is still applyable.) The apply routes themselves also don't check the deadline.

---

## 8. Smaller Issues (⚪)

- **Profile page over-promises persistence.** `ProfilePage.handleSave` only persists `name` and `phone` via `updateCurrentUser` (`ProfilePage.tsx:47`); DOB, gender, addresses, and skills are discarded (the `User` type has no fields for them). The page claims changes "auto-populate across new applications," but the apply wizards ignore the profile entirely.
- **User Management lets an admin demote/lock themselves.** The inline role `<select>` includes `applicant` and can target the current user (`UserManagementPage.tsx:121-130`); changing your own role updates storage but not the in-memory `currentUser`, desyncing the session. No "last super admin" protection.
- **Document Center progress bar overshoots** to 115% before completing (`DocumentCenterPage.tsx:98-119`; starts at 15, steps +25).
- **`ApplicationsListPage` institute filter is dead** — `instituteFilter` state exists and is applied (`:57`) but no dropdown ever changes it from `'All'` (`:30`).
- **`getStepStatus` treats `Waitlisted` oddly** — a waitlisted candidate shows the "Final Decision/Selected" step as completed-green (`ApplicationDetailPage.tsx:62-78`, same in `TrackApplicationPage`).
- **`AdminLoginPage` never uses `email`** to determine identity (see §1.5); the field is decorative.
- **Interview eval default scores are inconsistent** — state defaults 9/8/9 (`InterviewsPage.tsx:31-33`) but `handleOpenEval` resets to 8/8/8 (`:50-52`).

---

## Suggested Priority Order

1. **Introduce real auth + route guards** (§1) and gate the role-switcher behind a build flag — everything else is moot without this for a portal holding candidate PII.
2. **Fix cross-role data leakage** (§2): make notification filtering role-aware, remove the "show everyone's data" fallbacks, and add ownership checks on application detail.
3. **Wire the missing core flows** (§3): interview scheduling, job editing, reviewer assignment, and Document-Center→application attachment; persist Document Center and Admin Settings.
4. **Make the apply wizards real** (§4): remove hard-coded PII defaults, add per-step validation, and give the Non-Teaching form editable skills/certs/references.
5. **Harden the status state machine & audit trail** (§5), then clean up analytics accuracy (§6) and deadline enforcement (§7).

> Note: This is a front-end-only prototype (all state in `localStorage`). Several of the above ("secure encrypted query," "immutable audit log," "DPDP-compliant retention," "verification email dispatched") are presented in the UI as if a secure backend exists. A production recruitment system will need a real server, database, authentication, file storage, and email service; many issues here dissolve once that layer exists, but the **logic/wiring gaps in the UI (unwired features, missing validation, role-blind filters, pre-filled PII) should be fixed regardless.**
