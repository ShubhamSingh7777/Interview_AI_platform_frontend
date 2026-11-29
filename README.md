# AI Interview Platform: Frontend

Next.js app for the [AI Interview Platform](https://github.com/ShubhamSingh7777/Interview_AI). Candidates find jobs, apply and take an AI-led interview; admins manage jobs and review AI screening scores and interview reports.

## Stack

Next.js 14 (App Router) · React 18 · TypeScript · Tailwind CSS · Radix UI · Axios · react-hot-toast · lucide-react

## Pages

The app uses route groups to keep the two experiences separate, each with its own layout:

```
src/app/
├── (auth)/        login, register
├── (user)/        candidate area
│   ├── jobs/                       browse and apply
│   ├── applications/               track application status
│   ├── interview/[applicationId]/  live AI interview
│   ├── profile/
│   └── NotificationBell.tsx
└── (admin)/       recruiter area
    ├── dashboard/
    ├── manage-jobs/
    ├── manage-applications/        AI scores, summaries, interview reports
    └── manage-users/
```

## The interview screen

The interview runs as a chat-style flow against the backend:

1. `start`: backend creates the session and returns the first question
2. The candidate answers; each answer is sent to the backend, which forwards it to the AI interviewer
3. The next question comes back, and the transcript builds up on screen
4. When the AI marks the interview complete, the candidate sees a completion screen, while the detailed scoring report is visible only in the admin area

## Auth

The backend issues a JWT on login; the frontend keeps it in a cookie (`js-cookie`) and sends it with API calls through Axios. Route groups separate the candidate and admin layouts.

## Getting started

```bash
npm install
cp .env.example .env.local
npm run dev
```

App runs at `http://localhost:3000`.

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Backend URL, e.g. `http://localhost:4000` |

## Related repos

- [Backend (NestJS)](https://github.com/ShubhamSingh7777/Interview_AI_platform_backend)
- [AI service (FastAPI + LangGraph)](https://github.com/ShubhamSingh7777/Interview_AI_platform_ai_python)
