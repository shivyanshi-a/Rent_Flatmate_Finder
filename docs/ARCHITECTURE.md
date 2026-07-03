# NestMate architecture

NestMate is a local-first monorepo with two independently runnable TypeScript applications.

## Runtime

- `frontend`: Next.js App Router UI at `http://localhost:3000`
- `backend`: Express REST API and Socket.IO server at `http://localhost:5000`
- MongoDB: local MongoDB or Atlas, selected with `MONGODB_URI`
- Uploads: Cloudinary when configured, otherwise images stored in `backend/uploads` and served from `/uploads`
- Email: SMTP through Nodemailer; when SMTP is not configured, notifications remain in-app and email delivery is skipped
- AI: Gemini 2.5 Flash through `@google/genai`; every AI call has a deterministic weighted fallback

## Backend layers

Routes compose authentication, role authorization, upload, and Zod validation middleware. Controllers translate HTTP requests and responses. Services own business workflows and database coordination. Mongoose models own persistence rules and indexes. Socket handlers reuse the chat service rather than duplicating authorization or persistence.

Access tokens are short lived. Refresh tokens are random opaque values stored only as SHA-256 hashes, rotated on use, expire after `REFRESH_TOKEN_DAYS`, and are revoked on logout or password change. Browser clients hold tokens in local storage for this local-development application; production hosting should move refresh tokens to secure HTTP-only cookies.

## Main workflows

1. Owners publish listings with image uploads (Cloudinary or local disk).
2. Tenants complete a preference profile and browse active listings.
3. Compatibility scores are computed on demand, cached in MongoDB, and labelled as AI or rule based.
4. Tenants send one interest request per listing. Owners accept or reject it.
5. An accepted request unlocks a participant-only Socket.IO chat with persisted messages.
6. Workflow changes create in-app notifications and optionally send email.
7. Admin routes expose aggregate metrics and moderation actions.

## Security

Helmet, CORS allowlisting, request size limits, rate limiting, Zod validation, password hashing, JWT verification, role checks, ownership checks, upload MIME/size validation, centralized error handling, and Winston structured logs are applied at the API boundary.
