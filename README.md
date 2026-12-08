# Pop Figure API

A small REST API for cataloging Pop figures using the fields shown in the reference screenshots.

## Run locally

Set these environment variables before starting the API:

- `DATABASE_URL` — PostgreSQL connection string.
- `BETTER_AUTH_URL` — public base URL of this API (for example, `http://localhost:3000`).
- `BETTER_AUTH_SECRET` — strong, randomly generated secret for signing Better Auth data.
- `BETTER_AUTH_API_KEY` — Better Auth infrastructure API key used by the `dash` plugin.
- `PORT` — optional HTTP port (defaults to `3000`).

Keep secret values in your environment or a local, untracked secrets manager; do
not commit or print them. The auth schema is created or updated with Better
Auth's CLI migration command. The database role must be allowed to create and
alter the required tables:

```bash
npm install
npm run db:migrate
npm start
```

The server listens on `http://localhost:3000` (or `PORT`).

Visit `/login` to create an account, sign in, or sign out. Email/password
accounts are stored in PostgreSQL. `/health` remains public; all `/figures`
endpoints require a valid signed-in session.

## Endpoints

- `GET /health`
- `GET /figures?search=loki&category=Marvel&franchise=Loki&releaseYear=2021&page=1&limit=50`
- `GET /figures/:popNumber`
- `POST /figures`
- `PATCH /figures/:popNumber`
- `DELETE /figures/:popNumber`

Better Auth handles its routes under `/api/auth/*`, including the login page's
sign-up, sign-in, session, and sign-out requests.

Create and update requests use JSON:

```json
{
  "popNumber": "898",
  "name": "President Loki",
  "releaseYear": 2021,
  "category": "Marvel",
  "franchise": "Loki",
  "releaseYearEstimated": false
}
```

`popNumber` is a string so values such as `"06"` remain unchanged. The asterisk in `2023*` is represented by `releaseYearEstimated: true`.
