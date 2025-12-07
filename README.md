# Notes API (Express + MongoDB)

This project provides a simple Notes REST API built with Express and MongoDB (Mongoose). It's intended to run with Bun as the package manager (Bun loads `.env` automatically).

Quick start

1. Install dependencies with Bun:

```bash
bun install
```

2. Create a `.env` (or copy `.env.example`) and set `MONGODB_URI`.

3. Start the server:

```bash
bun run start
```

Server runs on `http://localhost:3000` by default.

Documentation

- **Swagger UI**: Visit `http://localhost:3000/api-docs` for interactive API documentation.

API endpoints

- **Auth**

  - `POST /api/auth/register` — register: `{ email, password }` → returns `{ accessToken, refreshToken, user }`
  - `POST /api/auth/login` — login: `{ email, password }` → returns `{ accessToken, refreshToken, user }`
  - `POST /api/auth/refresh` — rotate refresh token: `{ refreshToken }` → returns new `{ accessToken, refreshToken }`
  - `POST /api/auth/logout` — revoke refresh token: `{ refreshToken }`

- **Notes (authenticated)** — all note routes require `Authorization: Bearer <accessToken>` header
  - `GET /api/notes` — list notes for authenticated user
  - `POST /api/notes` — create note: `{ content }`
  - `GET /api/notes/:id` — get a note (must belong to authenticated user)
  - `PUT /api/notes/:id` — update a note (provide at least one of `content`)
  - `DELETE /api/notes/:id` — delete a note

Notes

Each note JSON looks like:

```json
{
  "id": "...",
  "content": "...",
  "userId": "...",
  "createdAt": "...",
  "updatedAt": "..."
}
```

# note_app_server

To install dependencies:

```bash
bun install
```

To run:

```bash
bun run index.ts
```

This project was created using `bun init` in bun v1.3.3. [Bun](https://bun.com) is a fast all-in-one JavaScript runtime.
