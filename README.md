# Statusfold

Statusfold is a weekly project desk. Each project has milestones marked done or open, and one weekly note. The `STATUS_REPORT` job writes a real brief: the percent of milestones done, the overdue count, and the latest note.

It is a status desk. It does not track meeting actions.

The palette is ink and paper green.

Website: https://imrandev.bd

## Features

- **Milestones.** Each milestone has a title, a due date, and a status of done or open. Nothing else counts as finished.
- **Weekly note.** The project keeps one current note. The brief quotes it as the latest note, whitespace collapsed into a sentence.
- **Real summary.** Percent done is rounded from done divided by all milestones. Zero milestones is zero percent. Overdue counts only open items before today.
- **STATUS_REPORT.** A job writes that paragraph into StatusReport with the Monday week start. Owners get a notice.
- **reportEnabled.** Turn the flag off and the same job completes without filing a new brief.
- **CSV.** Editors download a spreadsheet of code, owner, percent, overdue count, note, and the latest brief week.
- **Roles.** Administrators edit roles and delete users. Staff run projects, notes, milestones, and jobs. Readers use the desk.
- **Studio pages.** Field notes, pricing, testimonials, contact messages, files, and an audit log sit beside the fold.

## Contact

Imran Ahmed  
me@imrandev.bd  
https://github.com/imranbru99

## Stack

- Next.js 15 App Router, React 19, TypeScript
- Tailwind CSS 4
- Prisma 6 with SQLite
- bcryptjs password hashes
- jose JWT in an httpOnly cookie (`sf_session`)
- Route middleware plus permission checks
- `Job` table and `npm run jobs`

## Setup

From this directory:

```bash
npm install
npx prisma generate
npx prisma db push
npx prisma db seed
npm run check
npm run build
npm start
```

`npm run db:setup` generates the client, pushes the schema, and seeds. The database file is `prisma/dev.db`. Prisma resolves `file:./dev.db` from the `prisma` folder. The app rewrites that relative URL to the same absolute file so Next.js and the job runner open it.

Copy `.env.example` to `.env` if you are starting fresh. `JWT_SECRET` must be at least 32 characters. Set `NEXT_PUBLIC_APP_URL` to an `https://` origin in production so the session cookie is marked Secure.

## Accounts

| Role | Email | Password |
| --- | --- | --- |
| ADMIN | admin@statusfold.test | Admin12345! |
| STAFF | staff@statusfold.test | Staff12345! |
| USER | user@statusfold.test | User12345! |

Registration creates a reader. Only an administrator can edit roles or delete a user. Staff can edit projects, milestones, notes, and run jobs. Staff cannot open Roles, cannot hold `users.delete` or `roles.manage`, and cannot delete a user. Nobody can delete their own account, the last administrator, or a person who still owns a project. Staff also cannot edit an administrator or assign the admin role.

Change these passwords before any public deploy. The sign-in page lists them so a local desk is usable.

## What the report writes

1. Count milestones whose status is `done`.
2. Percent is that count divided by every milestone, times 100, rounded to the nearest whole number. No milestones means 0%.
3. Overdue means status is `open` and the due date is before today (UTC). A done milestone is never overdue. A milestone due today is not overdue.
4. The latest note is the project weekly note. A blank note becomes “No weekly note is on file.”
5. The body is one paragraph beginning `Statusfold week of` the Monday date, then the project, the percent, the overdue count, and the note.

The homepage, the CSV, and the `STATUS_REPORT` job use that same function.

Seeded projects:

- River Kiln Studio (`RK-04`) is owned by the reader. One milestone is done, two are open in the future, so nothing is overdue.
- Cedar Annex (`CA-12`) is owned by staff. The cut glass is done. “Book the installer” is open and past its date, so this is the overdue project. The roof date is still ahead.

## Jobs

The studio Jobs screen can enqueue `STATUS_REPORT` and process pending jobs.

```bash
npm run jobs
```

Seed data includes one completed job and one pending job. `npm run check` asserts the percent, the overdue rule, the note line, and the paused-flag sentence without touching the database.

## Feature flag

Stored in `Setting` and edited at `/admin/settings`:

- `reportEnabled` — when on, `STATUS_REPORT` files a `StatusReport` for each open project (or the one project in the payload). When off, the job completes with “reportEnabled is off. Status reports were left unchanged.”

Archived projects are skipped by the all-projects job.

## CSV

Editors with `reports.export` download `/admin/projects/export`. The file is `statusfold-projects.csv` and includes code, owner, percent done, overdue count, weekly note, and the latest brief week.

## Routes

Public: `/`, `/about`, `/features`, `/method`, `/cadence`, `/samples`, `/pricing`, `/blog`, `/blog/[slug]`, `/contact`, `/login`, `/register`, `/privacy`, `/terms`, `/faq`, `/changelog`, `/403`, `/server-error`

Reading desk: `/desk`, `/desk/projects`, `/desk/projects/[id]`, `/desk/milestones`, `/desk/overdue`, `/desk/notes`, `/desk/reports`, `/desk/reports/[id]`, `/desk/notifications`, `/desk/profile`

Studio: `/admin`, `/admin/projects`, `/admin/projects/new`, `/admin/projects/[id]`, `/admin/milestones`, `/admin/milestones/new`, `/admin/milestones/[id]`, `/admin/overdue`, `/admin/notes`, `/admin/reports`, `/admin/reports/[id]`, `/admin/jobs`, `/admin/users`, `/admin/users/new`, `/admin/users/[id]`, `/admin/roles`, `/admin/roles/[id]`, `/admin/audit`, `/admin/notifications`, `/admin/messages`, `/admin/blog`, `/admin/blog/new`, `/admin/blog/[id]`, `/admin/testimonials`, `/admin/pricing`, `/admin/media`, `/admin/settings`, `/admin/account`

There is no `/500` route. A failed page renders its error screen, and `/server-error` explains how to recover.

## Contact
Imran Ahmed
Email: me@imrandev.bd
GitHub: https://github.com/imranbru99
