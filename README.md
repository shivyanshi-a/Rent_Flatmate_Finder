# NestMate

Local-first rent and flatmate finder with role-based accounts, listings, explainable Gemini-assisted compatibility, interest workflows, real-time chat, email/in-app notifications, and admin controls.

## Prerequisites

- Node.js 20.9 or newer
- npm
- MongoDB running locally, or an Atlas connection string
- Optional: Gemini API key, Cloudinary credentials, and SMTP account

## Setup

1. Run `npm install` in the repository root.
2. Copy `backend/.env.example` to `backend/.env` and replace `JWT_ACCESS_SECRET` with at least 32 random characters.
3. Copy `frontend/.env.example` to `frontend/.env.local`.
4. Start MongoDB.
5. Run `npm run dev`.
6. Open `http://localhost:3000`. The API health check is `http://localhost:5000/api/v1/health`.

To create or reset the local administrator account, set `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `backend/.env`, then run:

```bash
npm run seed
```

### Optional services

- **Gemini**: set `GEMINI_API_KEY` for AI-powered compatibility scoring and explanations. Without it, NestMate uses the deterministic weighted engine.
- **Cloudinary**: set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` for cloud image storage. Without it, images are stored in `backend/uploads`.
- **SMTP**: configure `SMTP_*` variables for email notifications. Without SMTP, all workflow notifications still appear in the application.

## Commands

- `npm run dev` — frontend and API together
- `npm run build` — production builds for local use
- `npm run typecheck` — TypeScript checks
- `npm run lint` — workspace lint
- `npm run seed` — create or reset the admin account

## Stack

**Backend:** Node.js, Express, TypeScript, MongoDB, Mongoose, JWT + refresh tokens, bcrypt, Zod, Winston, Socket.IO, Nodemailer, Gemini 2.5 Flash, Multer, Cloudinary

**Frontend:** Next.js App Router, TypeScript, TailwindCSS, shadcn-style UI, React Hook Form, Axios, Zod

Architecture and contracts live in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md), [`docs/DATABASE_SCHEMA.md`](docs/DATABASE_SCHEMA.md), and [`docs/API_DESIGN.md`](docs/API_DESIGN.md).

This repository intentionally contains no deployment, container, or CI/CD configuration.
