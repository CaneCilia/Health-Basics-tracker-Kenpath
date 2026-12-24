# Health Tracker REST API

From `server/`, run `npm ci`, copy `.env.example` to `.env` on first setup, and configure PostgreSQL and a random JWT secret as shown in the example. Set CLIENT_ORIGIN to the frontend origin. Run `npx prisma generate` and apply migrations with `npx prisma migrate deploy` to the intended database. Use `npm start` or `npm run dev`.

| Method | Path | Success |
| --- | --- | --- |
| GET | /api/health | 200 when PostgreSQL responds, 503 when unavailable |
| POST | /api/auth/register | 201 with user and token |
| POST | /api/auth/login | 200 with user and token |
| GET | /api/auth/me | 200 with the authenticated user |

Both POST routes accept JSON containing only email and password. Registration requires at least 12 characters. Passwords must fit in 72 UTF-8 bytes. Emails are trimmed and lowercased.

Send `Authorization: Bearer <token>` to /api/auth/me. Tokens expire after 15 minutes by default. The token subject determines the account. User objects contain id, email and createdAt.

Errors use `{"error":"message"}`. Invalid requests return 400, failed authentication returns 401 and duplicate registrations return 409. Registration and login share a limit of 20 requests per IP per 15 minutes per server process (429).

## Glucose readings

Send `Authorization: Bearer <token>` on every request. The server derives ownership from the token. Missing or invalid credentials return 401.

| Method | Path | Success |
| --- | --- | --- |
| POST | /api/readings | 201 with `reading` |
| GET | /api/readings | 200 with `readings`, newest date first, then slot order |
| GET | /api/readings/:id | 200 with `reading` |
| PATCH | /api/readings/:id | 200 with updated `reading` |
| DELETE | /api/readings/:id | 200 with confirmation message |

Example POST body

```json
{ "valueMgDl": 105, "timeSlot": "FASTING", "readingDate": "2024-02-29" }
```

POST requires all three fields. PATCH accepts any nonempty subset. Responses add `id` and `createdAt`.
Use an integer from 40 to 600 mg/dL and a valid YYYY-MM-DD date through today in UTC. Each account can record FASTING, BEFORE_MEAL, AFTER_MEAL and BEDTIME once each per date.

Invalid input returns 400. An occupied date and slot returns 409. Missing readings and readings owned by another account both return 404.

## Integration tests

Set TEST_DATABASE_URL in the shell to a separate migrated PostgreSQL database before running `npm test`. The tests create random accounts and remove them on completion.
