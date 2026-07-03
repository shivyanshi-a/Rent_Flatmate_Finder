# REST API

All routes are prefixed with `/api/v1`. Successful responses use `{ success: true, data, meta? }`; errors use `{ success: false, error: { code, message, details? } }`.

## Public and authentication

| Method | Route | Purpose |
|---|---|---|
| GET | `/health` | Process and database health |
| POST | `/auth/register` | Create tenant or owner account |
| POST | `/auth/login` | Issue access and refresh tokens |
| POST | `/auth/refresh` | Rotate refresh token |
| POST | `/auth/logout` | Revoke refresh token |
| GET | `/auth/me` | Current user |

## Listings and matching

| Method | Route | Access |
|---|---|---|
| GET | `/listings` | Public; search, filter, sort, paginate |
| GET | `/listings/:id` | Public |
| POST | `/listings` | Owner; multipart images |
| PATCH | `/listings/:id` | Listing owner |
| DELETE | `/listings/:id` | Listing owner or admin |
| GET | `/listings/mine` | Owner |
| GET | `/compatibility/:listingId` | Tenant |
| POST | `/compatibility/:listingId/recompute` | Tenant |

## Profiles, requests, chat, notifications

| Method | Route | Access |
|---|---|---|
| GET/PATCH | `/tenant-profile` | Tenant |
| POST | `/requests` | Tenant |
| GET | `/requests` | Tenant or owner; scoped automatically |
| PATCH | `/requests/:id/status` | Owner accepts/rejects |
| PATCH | `/requests/:id/withdraw` | Tenant |
| GET | `/chat/:requestId/messages` | Accepted-request participant |
| PATCH | `/chat/:requestId/read` | Accepted-request participant |
| GET | `/notifications` | Authenticated |
| PATCH | `/notifications/:id/read` | Recipient |
| PATCH | `/notifications/read-all` | Authenticated |

## Admin

| Method | Route |
|---|---|
| GET | `/admin/stats` |
| GET | `/admin/users` |
| PATCH | `/admin/users/:id/status` |
| GET | `/admin/listings` |
| PATCH | `/admin/listings/:id/status` |

Socket.IO authenticates with `handshake.auth.token`. Events are `chat:join`, `chat:send`, `chat:message`, `chat:typing`, `chat:read`, and `notification:new`.
