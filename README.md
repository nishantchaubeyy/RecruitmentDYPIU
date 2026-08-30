# DYPIU Recruitment Portal

A React + TypeScript + Vite single-page prototype for Dr. D. Y. Patil International University's
teaching & non-teaching recruitment workflow. All data is stored in the browser's `localStorage`
(there is no backend yet — see the `// TODO(backend):` markers in the source).

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # type-check + production build
npm run preview  # serve the production build
```

## Demo credentials

Passwords are validated against seeded accounts (stored as a reversible stub hash — **prototype only**).

| Role                | Email                        | Password                 |
| ------------------- | ---------------------------- | ------------------------ |
| Super Administrator | `admin@dypiu.ac.in`          | `UniversitySecure@2026`  |
| HR Admin            | `hr@dypiu.ac.in`             | `UniversitySecure@2026`  |
| Selection Committee | `selection.engg@dypiu.ac.in` | `UniversitySecure@2026`  |
| Applicant (demo)    | `rajesh.sharma@example.com`  | `DemoPass@2026`          |

- Admin portal sign-in is at `/admin/login`; applicants sign in at `/login`.
- New internal users provisioned in **User Management** get the temporary password `ChangeMe@2026`.
- New applicant registrations must confirm a 6-digit code on the verification screen (shown on-screen
  in demo mode instead of being emailed).

## Access control

- `/applicant/*` requires a signed-in applicant; `/admin/*` requires an admin role; `/admin/users`
  is Super-Admin only. Unauthenticated visitors are redirected to the relevant login page.
- The default (logged-out) user is an unauthenticated **guest**, never an administrator.

## Sandbox / persona-switch mode

The one-click role-switcher bar is a development affordance and is **hidden by default**. To enable it,
run with the flag set:

```bash
# .env.local
VITE_SANDBOX_MODE=true
```

Leave it unset (or `false`) for any shared/production-like build.

## Resetting demo data

Data is versioned under `dypiu_portal_*_v2` keys. To start fresh, clear the site's `localStorage`
in your browser's dev tools and reload.
