# DYPIU CAREER PORTAL
### Production Development & Implementation Documentation
**Public Applicant Portal & HR Recruitment Management System**

- **Prepared for:** Dr. D. Y. Patil International University (DYPIU)
- **Document Version:** 1.0
- **Date:** 24 August 2026
- **Status:** Draft for Review

---

## Table of Contents
1. [Executive Summary](#1-executive-summary)
2. [Introduction](#2-introduction)
3. [Project Scope](#3-project-scope)
4. [System Architecture Overview](#4-system-architecture-overview)
5. [Technology Stack](#5-technology-stack)
6. [Database Design](#6-database-design)
7. [Public Applicant Portal](#7-public-applicant-portal)
8. [HR Recruitment Dashboard](#8-hr-recruitment-dashboard)
9. [Vacancy Management](#9-vacancy-management)
10. [Application Management](#10-application-management)
11. [Application Status Workflow](#11-application-status-workflow)
12. [Security & Data Protection](#12-security--data-protection)
13. [Notification System](#13-notification-system)
14. [Reports & Analytics](#14-reports--analytics)
15. [Non-Functional Requirements](#15-non-functional-requirements)
16. [Testing Strategy](#16-testing-strategy)
17. [Deployment & Environments](#17-deployment--environments)
18. [Suggested Team & Roles](#18-suggested-team--roles)
19. [Phase-by-Phase Implementation Plan](#19-phase-by-phase-implementation-plan)
20. [MVP vs. Future Releases](#20-mvp-vs-future-releases)
21. [Risks & Mitigations](#21-risks--mitigations)
22. [Assumptions & Open Questions for DYPIU Stakeholders](#22-assumptions--open-questions-for-dypiu-stakeholders)
23. [Summary of Corrections Made to the Original Roadmap](#23-summary-of-corrections-made-to-the-original-roadmap)
24. [Glossary](#24-glossary)

---

## 1. Executive Summary

DYPIU requires a production-grade Career Portal consisting of two connected applications: a Public Applicant Portal, where candidates discover vacancies and submit Teaching or Non-Teaching applications, and an HR Recruitment Portal, where HR staff manage vacancies, screen and shortlist applicants, coordinate interviews, and generate recruitment reports. This document defines the end-to-end architecture, functional scope, data model, security posture, non-functional requirements, and a phased delivery plan for building the system.

This version supersedes an earlier internal roadmap draft. It keeps the structure that draft got right — a clear split between the applicant-facing and HR-facing portals, a phased MVP-first rollout, and folder-per-job document storage — while correcting several gaps that would cause problems in a real production deployment for a university handling personal data and CVs: missing data-privacy and retention rules, no concrete timeline or team plan, no non-functional requirements (performance, accessibility, backup/DR), no spam/duplicate-application controls, and status/notification flows that were described but never tied to explicit business rules. Section 23 lists every specific correction made.

### 1.1 Key Objectives
- Replace manual, email-based recruitment with a searchable, trackable digital workflow for both Teaching and Non-Teaching positions.
- Give HR a single operational dashboard to publish vacancies, screen applicants, shortlist, schedule interviews, and report on hiring funnels.
- Give applicants a transparent, self-service view of their application status from submission to final decision.
- Protect candidate personal data and documents in line with India's Digital Personal Data Protection Act, 2023 (DPDP Act) and standard information-security practice.
- Deliver a working, demonstrable MVP quickly, then layer in interviews, notifications, and analytics in later phases.

---

## 2. Introduction

Dr. D. Y. Patil International University (DYPIU) currently manages recruitment across its constituent institutes without a unified digital system. Vacancies, applications, CVs, and interview coordination are handled through disparate, largely manual channels. This creates duplicate effort for HR, poor visibility for candidates, and no structured audit trail for recruitment decisions.

The Career Portal is being built to consolidate this process into two purpose-built applications sharing one backend and database: a public-facing recruitment site, and an internal HR administration system. This document is the single source of truth for scope, architecture, and delivery sequencing, and is intended for the development team, HR stakeholders, and university IT/security reviewers.

---

## 3. Project Scope

### 3.1 In Scope
- Public job listing, search, and filtering (position, institute, employment type, department).
- Separate application forms and workflows for Teaching and Non-Teaching positions.
- Applicant account creation, login, profile, document upload, and application tracking.
- HR/Super Admin dashboard for vacancy creation, publishing, editing, and archiving.
- Application review: per-job application folders, CV/document viewing and downloading, status changes, HR comments.
- Search and filtering for HR across candidates, positions, dates, and statuses.
- Position-wise and institute-wise recruitment reports with export.
- Interview scheduling and evaluation (Phase 7 / Version 2).
- Email notifications for key status changes (Phase 8 / Version 2).

### 3.2 Out of Scope (this version)
- Payroll, onboarding, or HRMS integration after a candidate is selected.
- SMS notifications, AI-assisted candidate matching, and advanced analytics — deferred to Version 3.
- Integration with external job boards (LinkedIn, Naukri) for cross-posting — not committed in this phase; flagged as a future option.
- Single Sign-On with university staff directory (for HR/admin accounts) — recommended for a later phase; see Section 20.

---

## 4. System Architecture Overview

The system is a three-tier web application: a React single-page frontend split into public, applicant, and admin areas; a Node.js/Express REST API backend that owns all business logic and authorization; and a PostgreSQL database with a dedicated local file storage directory, on the same college server, for CVs and supporting documents. All three tiers are logically separated so the frontend never talks to the database or file storage directly.

### 4.1 High-Level Component Diagram

```text
CAREER PORTAL
 ├── Public / Applicant Portal → Job Listings, Search & Filter, Applicant Login, Profile, Apply, Documents, Notifications, Application Tracking 
 └── HR / Admin Portal → Dashboard, Vacancy Management, Application Review, Screening & Shortlisting, Interviews, Reports, User & Role Management, Audit History 
```

Both portals talk exclusively to a shared Backend REST API, which in turn talks to PostgreSQL (structured data), local File Storage on the college server (CVs and documents), and a Notification Service (email, and SMS in a later phase).

### 4.2 Design Principles
- Single backend API serves both frontends — no business logic duplicated in the client.
- Stateless API authenticated via short-lived JWT access tokens plus refresh tokens; every request is authorized against role and resource ownership, not just role.
- Documents are never stored in the database — only metadata and a storage path/key are stored; binary files live in local file storage on the college server (Section 5).
- All status changes, vacancy edits, and document access are written to an append-only audit log (Section 13.1) — this was described as a database table in the original draft but never wired into the workflow; it is now a mandatory write on every state-changing action.

---

## 5. Technology Stack

| Layer | Technology | Notes |
| :--- | :--- | :--- |
| **Frontend** | React 18 + Vite + Tailwind CSS | SPA with route-level code-splitting for public / applicant / admin bundles so applicants never download admin code. |
| **Backend** | Node.js (LTS) + Express.js | REST API; TypeScript recommended over plain JS for a system of this size to catch schema/contract errors at compile time. |
| **Database** | PostgreSQL 15+ | Relational integrity for applications/status history; JSONB columns for flexible fields (e.g. per-job custom eligibility criteria). |
| **File Storage** | Local file storage on DYPIU's own server (Linux filesystem, dedicated uploads directory) | No external storage service is used. Files are written to a dedicated storage volume on the college server, outside the web root, mounted as persistent storage so uploads survive container redeploys; covered by the backup policy in Section 15/17. |
| **Authentication** | JWT (access + refresh tokens), bcrypt/argon2 password hashing | See Section 12 for password and session policy. |
| **Notifications** | Transactional email API (e.g. SES/SendGrid); SMS gateway added in Version 3 | Queue-based (see Section 15) so a slow email provider never blocks an HR action. |
| **Caching / Queue** | Redis | Session/rate-limit store and background job queue for emails, exports, and report generation. |
| **CI/CD** | GitHub Actions (or GitLab CI) + Docker | Automated test + build on every merge; see Section 21. |
| **Hosting** | Containerized deployment (Docker) on DYPIU's own on-premises college server | Separate dev, staging, and production environments — see Section 20. |

> *Note:* This adds three items the original draft omitted entirely: a caching/queue layer (Redis), a defined storage location for uploaded files, and a CI/CD tool — without which "phase 10 deployment" has no actual mechanism to deploy through.

---

## 6. Database Design

### 6.1 Core Entities
- `users` — shared login table for applicants, HR staff, panel members, and super admin (role column + status).
- `applicants` — profile data linked 1:1 to a user with role = applicant.
- `admins` — HR/Super Admin/Selection Committee profile data linked 1:1 to a user with an internal role.
- `departments`, `institutes` — reference data for DYPIU's constituent institutes and departments.
- `jobs` — one row per vacancy: title, department/institute, employment type, category (Teaching/Non-Teaching), qualifications, experience, salary band, deadline, status (draft/published/closed/archived).
- `job_requirements` — structured, queryable eligibility criteria per job (so filtering by qualification/experience is a query, not free text parsing).
- `applications` — one row per applicant-per-job, with a unique constraint on (`applicant_id`, `job_id`) to prevent duplicate submissions — missing from the original draft.
- `application_documents` — CV and supporting document metadata (type, filename, storage key, size, uploaded_at).
- `application_status_history` — append-only log of every status transition, who made it, and when.
- `comments` — HR comments on an application, separate from status history so remarks aren't lost when status changes.
- `interviews`, `interview_panel`, `interview_evaluations` — Phase 7 interview scheduling and scoring.
- `notifications` — outbound notification log (type, channel, sent_at, delivery status).
- `audit_logs` — system-wide audit trail for sensitive actions (login, document download, status change, vacancy publish/close).
- `reports` — saved/generated report snapshots for point-in-time recruitment reporting.

### 6.2 Key Relationships
A `USER` owns one `APPLICANT` profile. An `APPLICANT` submits many `APPLICATIONS`. Each `APPLICATION` belongs to exactly one `JOB`, has many `DOCUMENTS`, a full `STATUS HISTORY`, zero or more `COMMENTS`, and zero or more `INTERVIEWS`. Each `JOB` belongs to a `Department`/`Institute` and defines its own eligibility, qualifications, experience band, salary, and deadline.

### 6.3 Data Integrity Rules Added in This Version
- **Unique constraint:** an applicant cannot submit two applications to the same job posting.
- A job cannot be published without a deadline, at least one required document type, and an owning department/institute.
- Status transitions are constrained to the workflow in Section 11 at the database/service layer, not just enforced in the UI — an HR user cannot set "Selected" directly from "Application Submitted" via a direct API call.
- Soft-delete (an `is_archived` / `deleted_at` flag) is used for jobs and applications instead of hard delete, preserving audit history.

---

## 7. Public Applicant Portal

### 7.1 Homepage
The homepage leads with a clear value statement ("Build Your Career With DYPIU"), a job search bar (keyword, institute, employment type), and a Current Openings section listing active vacancies as cards showing institute, employment type, experience band, location, and Apply Now / View Details actions.

### 7.2 Teaching vs Non-Teaching Applications
Career Opportunities are split into Teaching Positions and Non-Teaching Positions rather than a single generic form, matching the fact that the required fields genuinely differ.

| Teaching Application Sections | Non-Teaching Application Sections |
| :--- | :--- |
| Personal Details | Personal Details |
| Academic Qualifications | Education |
| Teaching Experience | Professional Experience |
| Research / Publications | Skills |
| Certifications | Certifications |
| Skills | References |
| References | Documents |
| Documents | Declaration |
| Declaration → Preview → Submit | Preview → Submit |

A **Preview step** before final submission was missing from the original per-section flow and is added here — candidates should see a read-only summary of everything they entered before it becomes an immutable submitted application.

### 7.3 Application Rules Not Specified in the Original Draft
- Applications cannot be submitted after a job's deadline; the Apply action is disabled and replaced with "Applications Closed" once the deadline passes.
- Draft applications auto-save so a candidate filling a long Teaching form doesn't lose data on a session timeout.
- Document upload is restricted to PDF/JPEG/PNG, capped at a defined size (e.g. 5 MB per file), validated on both client and server — server-side validation is mandatory since client checks can be bypassed.
- A CAPTCHA or equivalent bot-mitigation is applied on registration and application submission to prevent scripted spam applications, which a public-facing government/university portal will attract.

### 7.4 Application Tracking
Every submission generates a human-readable reference (e.g. `APP-2026-000124`). The applicant dashboard (My Applications) lists position and status per application; opening one shows a step-by-step progress tracker:
$$\text{Submitted} \longrightarrow \text{Under Review} \longrightarrow \text{Shortlisted} \longrightarrow \text{Interview Scheduled} \longrightarrow \text{Final Decision}$$
so status reads as a journey rather than a single label.

---

## 8. HR Recruitment Dashboard

The HR dashboard is the primary operational screen, surfacing at-a-glance counts (Active Jobs, Total Applications, Shortlisted, Under Review) and a Recent Applications feed (candidate, position, institute, status).

### 8.1 Navigation Structure
- **Dashboard**
- **Recruitment** $\rightarrow$ Current Openings, Create Opening, Closed / Archived
- **Applications** $\rightarrow$ All Applications, Teaching, Non-Teaching
- **Screening** $\rightarrow$ Under Review, Shortlisted, Rejected
- **Interviews** $\rightarrow$ Schedule, Calendar, Evaluations
- **Reports**
- **Notifications**
- **User & Role Management** — *added:* the original draft has a Super Admin role and an RBAC table but no screen anywhere for a Super Admin to actually create HR/Selection Committee accounts and assign roles.
- **Settings**

---

## 9. Vacancy Management

HR creates a vacancy via a structured form: Position Title, Department/School, Institute, Employment Type, Number of Positions, Location, Qualification, Experience, Skills, Job Description, Salary/Pay Scale, Application Deadline, Required Documents, and Eligibility Criteria, with Save Draft and Publish actions.

### 9.1 Vacancy Lifecycle
$$\text{Draft} \longrightarrow \text{Published} \longrightarrow \text{Closed (deadline reached or manually closed)} \longrightarrow \text{Archived}$$

The original draft only mentions add/update/delete; delete is replaced with archive to preserve historical reporting data, and an explicit auto-close-on-deadline rule is added so HR doesn't have to remember to close every posting manually.
- HR can re-open a Closed vacancy by extending the deadline, which is logged in the audit trail.
- A vacancy cannot be edited (title, eligibility, deadline) once it has received applications without a warning, since changing criteria mid-flight is unfair to earlier applicants — edits after the first application trigger a confirmation and an audit note.

---

## 10. Application Management

Each job has its own application folder view: total applications, filter tabs (All / Under Review / Shortlisted / Rejected), and a table of candidates with qualification, experience, applied date, current status, and a View action.

### 10.1 Candidate Profile (HR View)
Opening a candidate shows Personal Information, Education, Experience, Skills, uploaded Documents (View/Download per file), current Recruitment Status (editable), and an HR Comment field.

### 10.2 Document Handling Rules Added
- Every document view/download by an HR user is written to `audit_logs` with the viewer's identity and timestamp — CVs are personal data and access must be traceable.
- Downloaded/viewed documents are served through an authenticated backend endpoint that streams the file from the college server's protected storage directory after checking the requester's role and permissions on every request — files are never placed in a publicly accessible web path or linked to directly.
- Rejected candidates' documents are retained only for a defined retention period (recommend aligning with DYPIU's records policy, e.g. 12 months) and then purged — the original draft never addresses what happens to a rejected candidate's personal data, which is a real DPDP Act compliance gap for a university system.

---

## 11. Application Status Workflow

Status is a configurable workflow, not a hard-coded UI label, so the recruitment process can evolve without a frontend release.

| Step | Status | Who Can Trigger | Notification Sent |
| :---: | :--- | :--- | :--- |
| **1** | Application Submitted | Applicant (system-generated) | Yes — confirmation with reference number |
| **2** | Under Review | HR | No |
| **3** | Shortlisted | HR | Yes |
| **4** | Interview Scheduled | HR / Selection Committee | Yes — date, time, mode |
| **5** | Interview Completed | Selection Committee | No |
| **6** | Selected / Waitlisted / Not Selected | HR (final decision) | Yes |
| **—** | Rejected (can occur at Under Review or Shortlisted stage) | HR | Yes |

Every transition writes to `application_status_history` with actor, timestamp, and optional comment. Transitions that skip stages (e.g. Submitted $\rightarrow$ Selected) are blocked at the API layer — the original draft states "don't hard-code status into the UI" but doesn't define who can move a status or which transitions are valid, which is added here.

---

## 12. Security & Data Protection

### 12.1 Authentication & Access Control
- Role-Based Access Control (RBAC) enforced server-side on every endpoint, not just hidden in the UI.
- Passwords hashed with bcrypt or argon2; minimum complexity policy enforced at registration.
- Email verification required before an applicant account can submit an application.
- Short-lived JWT access tokens with refresh-token rotation; refresh tokens revocable on logout/password change.
- Account lockout / exponential backoff after repeated failed login attempts on both applicant and HR accounts.
- Multi-factor authentication recommended for Super Admin and HR accounts given they access personal data at scale — not present in the original draft, which only lists RBAC roles.

### 12.2 Roles & Permissions

| Role | Permissions |
| :--- | :--- |
| **Super Admin** | Full system access: user/role management, all vacancies, all applications, system settings, audit logs. |
| **HR Admin** | Manage jobs (create/edit/publish/close), view all applications, shortlist/reject, schedule interviews, generate reports. |
| **Selection Committee** | View only assigned candidates and their relevant documents, submit evaluations and recommendations; cannot change application status directly. |
| **Applicant** | View published jobs, apply, upload own documents, track own applications, receive notifications. |

### 12.3 Data Protection & Compliance
- Personal data and CVs are handled per India's Digital Personal Data Protection Act, 2023: a stated purpose for collection, applicant consent at registration, and a defined retention/deletion policy (see Section 10.2).
- All traffic served over HTTPS/TLS; data encrypted at rest in both the database and the college server's file storage volume (disk/volume-level encryption).
- File uploads validated for type and size server-side, and scanned for malware before being made available to HR.
- API rate limiting on public endpoints (login, registration, application submission) to prevent abuse.
- Regular dependency and vulnerability scanning as part of CI (Section 21).

### 12.4 Gaps in the Original Draft
The original document lists RBAC roles and mentions "secure document access" and "audit logs" as Phase-10 checklist items, but never specifies password policy, session/token strategy, data retention, or a compliance framework. All of the above are new in this version.

---

## 13. Notification System

A queue-backed notification service decouples user-facing actions from third-party delivery latency: 
$$\text{Application submitted} \longrightarrow \text{Backend} \longrightarrow \text{Notification Queue} \longrightarrow \text{Email (Portal notification always created; SMS added in Version 3)}.$$

### 13.1 Notification & Audit Events

| Event | Recipient | Channel |
| :--- | :--- | :--- |
| **Application submitted** | Applicant | Email + Portal |
| **Shortlisted** | Applicant | Email + Portal |
| **Interview scheduled** | Applicant, Panel members | Email + Portal |
| **Final decision (Selected/Not Selected/Waitlisted)** | Applicant | Email + Portal |
| **New application received** | HR Admin(s) for that job | Portal (digest, not per-application email) |

> *Design Note:* A digest notification for HR — rather than one email per application — is added because a popular posting can draw hundreds of applications, and per-application HR emails at that volume are noise, not signal.

---

## 14. Reports & Analytics

Position-wise recruitment reports show posted date, total applications, and counts under review, shortlisted, and rejected, with Export to Excel/PDF. This version adds institute-wise, department-wise, date-range, and status-wise report dimensions, plus CSV export for HR staff who want to pivot data themselves.

### Search & Filters (HR side)
Search by candidate name or position, with filters for institute, department, position, application status, experience, qualification, location, and application date range, plus Apply Filters / Clear Filters / Export actions.

---

## 15. Non-Functional Requirements

The original roadmap covers functional modules in detail but says nothing about how the system should perform, scale, or degrade — required for something billed as "production." This section fills that gap.

| Category | Requirement |
| :--- | :--- |
| **Performance** | Public job listing and search pages load within 2 seconds under normal load; application submission with document upload completes within 10 seconds on a standard broadband connection. |
| **Scalability** | Runs on a single college server initially; the backend is still built stateless so it can be scaled horizontally behind a load balancer later if needed. Database read replicas considered if reporting queries start to contend with transactional traffic. |
| **Availability** | Target 99.5% uptime for the public portal, especially in the days around a posted deadline, when traffic peaks. |
| **Backup & Disaster Recovery** | Automated daily database backups with point-in-time recovery; the file storage directory on the college server is backed up on the same schedule (no cloud versioning available, so backup discipline matters more here); documented restore procedure tested at least once per major release. |
| **Accessibility** | Public-facing pages meet WCAG 2.1 AA at minimum, since this is a public university service. |
| **Browser & Device Support** | Latest two versions of Chrome, Edge, Firefox, Safari; fully responsive layouts for mobile applicants, who are a large share of job seekers. |
| **Monitoring & Logging** | Centralized application logs, uptime monitoring/alerting, and error tracking (e.g. Sentry) from Phase 1 onward, not bolted on at the end. |
| **Data Volume** | Design assumes hundreds of concurrent vacancies and tens of thousands of applications per year; indexes on `jobs.status`, `applications.status`, and `applications.job_id` from day one. |

---

## 16. Testing Strategy

Testing runs continuously through delivery rather than as a single end-of-project phase: 
$$\text{Unit Testing} \longrightarrow \text{API Testing} \longrightarrow \text{Frontend Testing} \longrightarrow \text{Integration Testing} \longrightarrow \text{Security Testing} \longrightarrow \text{Accessibility Testing} \longrightarrow \text{User Acceptance Testing (UAT)}$$ 
with real HR staff and a small applicant pilot group before go-live.

- Unit tests for status-transition rules, deadline enforcement, and duplicate-application prevention, since these are the rules most likely to be quietly broken by a later change.
- Load testing before the first live recruitment cycle with a public deadline, since traffic spikes sharply in the final hours before a deadline.
- UAT sign-off from HR is a formal gate before Phase 5/6 goes live, not just a checklist item.

---

## 17. Deployment & Environments

Three environments are maintained: Development (active feature work), Staging (a production-like environment for UAT and pre-release testing), and Production. The original draft's deployment diagram only shows Frontend $\rightarrow$ Backend $\rightarrow$ PostgreSQL $\rightarrow$ File Storage with no environment strategy; this section adds one, since deploying untested code straight to production is not viable for a system holding personal data.

### 17.1 CI/CD Pipeline
1. Developer opens a pull request against the main branch.
2. CI runs automated tests, linting, and a security/dependency scan.
3. On merge, the build is automatically deployed to Staging.
4. After UAT/manual sign-off, the same build artifact is promoted to Production — never rebuilt from source at deploy time, so what was tested is exactly what ships.

### 17.2 Production Topology
$$\text{Internet} \longrightarrow \text{University network / firewall} \longrightarrow \text{DYPIU college server running Docker services}$$
Running containerized Frontend, Backend API, PostgreSQL (with backups), local file storage, and Redis (sessions/queues) as Docker services on one machine. No external load balancer, CDN, or cloud storage is required at this scale; if traffic later outgrows a single server, the backend and Redis can be split onto a second machine behind a load balancer without changing the application code (see Section 21).

---

## 18. Suggested Team & Roles

| Role | Responsibility | Approx. Allocation |
| :--- | :--- | :--- |
| **Project / Product Lead** | Scope, stakeholder sign-off with HR, prioritization | Part-time, throughout |
| **Backend Developer(s)** | API, business logic, database, integrations | 1–2, full-time |
| **Frontend Developer(s)** | React apps for public, applicant, and admin areas | 1–2, full-time |
| **UI/UX Designer** | Wireframes and visual design before Phase 2 build starts | Part-time, front-loaded |
| **QA / Tester** | Test plans, regression, UAT coordination | Part-time, ramps up from Phase 4 |
| **DevOps / Infra** | CI/CD, environments, monitoring, backups | Part-time, front-loaded then on-call |
| **HR Stakeholder(s)** | Requirements validation, UAT sign-off each phase | Part-time, ongoing |

> *Note:* The original draft has no team or timeline section at all, which makes a 10-phase plan hard to actually schedule. Indicative durations are given per phase in Section 19; actual duration depends on team size confirmed above.

---

## 19. Phase-by-Phase Implementation Plan

Delivery is intentionally incremental — each phase produces something demonstrable rather than building every module in parallel. Durations below are indicative for a team of 2 backend + 2 frontend developers and assume the previous phase's UAT has signed off.

| Phase | Goal | Key Deliverables |
| :--- | :--- | :--- |
| **1. Foundation** | Project setup | Repos, environments, DB schema v1, auth scaffolding, CI/CD pipeline |
| **2. Public Career Portal** | Browsable vacancies | Homepage, job listing, search/filter, job detail pages (read-only) |
| **3. Applicant Authentication** | Candidate accounts | Register, login, email verification, forgot password, profile |
| **4. Application System** | End-to-end apply flow | Teaching & Non-Teaching forms, document upload, draft save, preview, submit, reference number |
| **5. HR Dashboard** | HR can manage postings | Admin login, dashboard, create/edit/publish/close vacancy, application list |
| **6. Screening & Shortlisting** | First real screening cycle | Candidate profile view, CV view/download, status updates, comments, filters, audit logging |
| **7. Interview & Selection** | Full recruitment workflow | Interview scheduling, panel assignment, evaluation forms, final recommendation |
| **8. Notifications** | Automated candidate comms | Email templates and triggers for all key status events, notification queue |
| **9. Reports & Analytics** | Recruitment reporting | Position/institute/department/date/status reports, PDF/Excel/CSV export |
| **10. Security, Testing & Deployment** | Production readiness | Pen-test fixes, load testing, accessibility pass, staging $\rightarrow$ production rollout, monitoring live |

---

## 20. MVP vs. Future Releases

### 20.1 MVP (Version 1) — Phases 1–6, plus basic reporting
- Public job listings, Teaching/Non-Teaching split, search & filters, job details
- Applicant registration, login, application form, document upload, reference number, dashboard, tracking
- HR login, vacancy management, application management, candidate profile, CV view/download
- Status management with HR comments, filtering, basic position-wise reports
- Core security: RBAC, password hashing, HTTPS, audit logging on document access and status changes

### 20.2 Version 2
- Interview scheduling, selection committee workflow, evaluation forms
- Email notifications across all status events
- Advanced reports (institute/department/date-wise) with Excel/PDF export
- Full audit-log UI for Super Admin review

### 20.3 Version 3
- SMS notifications
- Automated resume screening / keyword matching
- Advanced recruitment analytics and dashboards
- Interview calendar integration (Google/Outlook)
- Offer letter / appointment management
- Optional SSO with university staff directory for HR/admin accounts

---

## 21. Risks & Mitigations

| Risk | Impact | Mitigation |
| :--- | :--- | :--- |
| **Traffic/application spikes just before a posting deadline** | Slow pages, failed submissions, applicant frustration | Load testing before go-live (Section 16); horizontally scalable backend; queue document processing rather than doing it inline. |
| **Personal data / CV exposure or retention beyond policy** | Regulatory (DPDP Act) and reputational risk | Authenticated, permission-checked document access (no public file links), access audit logging, defined retention/purge policy (Section 10.2). |
| **Scope creep across 10 phases** | Delayed MVP, budget overrun | Hard MVP boundary at end of Phase 6 (Section 20.1); later phases require a separate sign-off to start. |
| **Spam or scripted applications** | Noisy data, wasted HR review time | CAPTCHA, email verification requirement, rate limiting on submission endpoints. |
| **Status workflow changed ad hoc by developers later** | Inconsistent, unauditable recruitment decisions | Transitions enforced server-side against the defined workflow (Section 11), not just in the UI. |
| **Single point of failure — all storage is on one college server** | Database and CVs both unrecoverable after a hardware failure, since there is no cloud redundancy | Automated daily backups of both the database and the file storage directory copied off the server (e.g. to a separate drive/backup location, not just another folder on the same disk), RAID or equivalent disk redundancy on the server where feasible, and a documented, periodically tested restore procedure (Section 15). |

---

## 22. Assumptions & Open Questions for DYPIU Stakeholders

- Confirm whether HR/admin accounts should ultimately use university SSO instead of a separate login (affects Phase 5 and Section 12.1).
- Confirm document retention period for rejected candidates' CVs (Section 10.2) — a specific number of months/years is needed from DYPIU's records-management policy.
- Confirm whether Selection Committee members are DYPIU staff needing their own accounts, or external members needing a lighter-weight, time-boxed access mechanism.
- Confirm expected peak concurrent applicant volume around major postings, to size infrastructure in Section 15.
- Hosting is confirmed as an on-premises college server (Sections 5 and 17). Still to confirm: the server's specifications (CPU/RAM/disk capacity), its network setup (static IP/domain, firewall rules for public access), and where off-site backups will be stored.

---

## 23. Summary of Corrections Made to the Original Roadmap

*This section exists so reviewers can see exactly what changed and why, rather than having to diff the two documents.*

| Area | Original Draft | Correction in This Version |
| :--- | :--- | :--- |
| **Executive framing** | No summary; document opened directly into architecture diagrams. | Added Executive Summary (Section 1) and clear Scope statement (Section 3). |
| **Timelines** | Ten phases listed with no durations or team plan. | Added indicative per-phase durations and a suggested team structure (Sections 18–19). |
| **Data privacy** | `audit_logs` table named but not connected to any workflow; no retention policy. | DPDP Act–aligned retention/purge rule for rejected candidates; mandatory audit logging on document access and status changes (Sections 10.2, 12.3). |
| **Duplicate applications** | Not addressed. | Unique constraint on (applicant, job); deadline-based submission cutoff (Sections 6.3, 7.3). |
| **Status workflow enforcement** | "Don't hard-code status" stated, but no rule for who can change status or which transitions are valid. | Explicit workflow table with allowed actors per transition, enforced server-side (Section 11). |
| **Non-functional requirements** | Not present. | New Section 15: performance, scalability, availability, backup/DR, accessibility, monitoring. |
| **File storage location** | "Don't store CVs in Postgres" stated, but no concrete storage technology chosen. | Local file storage on DYPIU's own college server specified — no external cloud/object-storage dependency — with access via an authenticated backend endpoint and a scheduled backup policy (Sections 5, 10.2). |
| **Deployment mechanism** | Diagram shows Frontend/Backend/DB/Storage with no pipeline. | CI/CD pipeline and dev/staging/production environment strategy added (Section 17). |
| **Account provisioning** | Roles (Super Admin, HR, Selection Committee) defined, but no screen to create these accounts. | User & Role Management added to HR navigation (Section 8.1). |
| **Spam/abuse controls** | Not addressed for a public-facing form. | CAPTCHA, email verification, and rate limiting added (Sections 7.3, 12.3). |
| **HR notification volume** | One email per application implied. | Digest notification for HR instead of per-application email, to avoid alert fatigue at scale (Section 13.1). |
| **Testing** | Listed as a single end-of-project phase. | Reframed as continuous through delivery, with load and accessibility testing called out explicitly (Section 16). |

---

## 24. Glossary

| Term | Meaning |
| :--- | :--- |
| **RBAC** | Role-Based Access Control — restricting system actions based on a user's assigned role. |
| **JWT** | JSON Web Token — a signed token used to authenticate API requests without server-side session storage. |
| **MVP** | Minimum Viable Product — the smallest complete version of the system worth launching. |
| **UAT** | User Acceptance Testing — testing performed by actual HR/applicant stakeholders before go-live. |
| **DPDP Act** | Digital Personal Data Protection Act, 2023 — India's primary personal-data-protection law. |
| **Authenticated File Access** | A file download/view route that checks the requester's identity and role on every request before streaming the file, instead of exposing a permanent public link. |
| **CI/CD** | Continuous Integration / Continuous Deployment — automated testing and release pipeline. |
| **WCAG** | Web Content Accessibility Guidelines — the standard used to assess website accessibility. |

---
*End of document.*
