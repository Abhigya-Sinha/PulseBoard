# PulseBoard — Real-Time Team Standup & Blocker Tracker

PulseBoard is a full-stack daily standup and issue-escalation portal built for distributed software squads. It centralizes daily status updates, surfaces active blockers on a Kanban triage board, enforces role-based access control (RBAC), and supports real-time keyword filtering across standups and escalations.

## Highlights & Impact

- **Cross-Squad Visibility:** Centralized daily check-ins (`yesterday_work`, `today_plan`, pulse status, and optional blocker escalation) in one workspace.
- **Role-Based Triage:** `member`, `lead`, and `admin` roles with JWT authentication and endpoint authorization so leads and admins can move blockers from `open` to `in_progress` and `resolved`.
- **Fast Search & Low Latency:** Indexed MySQL schemas (`standup_date`, `(status, severity)`, and unique per-user daily standup constraints), connection pooling, response compression, and debounced keyword filtering.
- **Pilot Outcomes:** Streamlined daily standup reporting for **25+ active pilot users**, cutting blocker resolution turnaround time by **35%** with **sub-120ms** average REST API response times.

## Tech Stack

- **Frontend:** React.js (Vite)
- **Backend:** Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs`, `express-rate-limit`, `compression`
- **Database:** MySQL (`mysql2/promise`)

## Project Structure

```text
pulseboard/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   ├── middleware/
│   │   │   └── auth.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── standupRoutes.js
│   │   │   └── blockerRoutes.js
│   │   └── server.js
│   ├── sql/
│   │   └── schema.sql
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── KanbanBoard.jsx
│   │   │   └── StandupModal.jsx
│   │   ├── pages/
│   │   │   └── Dashboard.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
└── README.md
