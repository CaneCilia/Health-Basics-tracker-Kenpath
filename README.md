# Health Basics Tracker

Record glucose readings and review daily, month-to-date and previous-month reports. The React client connects to an Express API backed by PostgreSQL and Prisma.

## Run locally on Windows

Open two PowerShell terminals in the repository root, the folder containing this README. If you have already completed setup, skip to [Start the app](#start-the-app).

### First-time setup

Install Node.js 24 or later with npm. Start PostgreSQL and create a development database and a user with permission to create tables in it.

In terminal 1, install the server dependencies and create the environment file only if it is missing.

```powershell
Set-Location server
npm.cmd ci
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

Edit `server/.env` using [the server template](server/.env.example). Replace the example credentials and database name with your local values.

```dotenv
DATABASE_URL="postgresql://health_tracker_user:YOUR_PASSWORD@localhost:5432/health_basics_tracker"
```

Keep your existing `JWT_SECRET`. If it is blank, run the following command and paste its output after `JWT_SECRET=` in `server/.env`. Keep the secret out of Git and the client.

```powershell
node -p "require('node:crypto').randomBytes(32).toString('hex')"
```

Leave `SHADOW_DATABASE_URL` empty for this setup. If you use it for development migrations, use a separate disposable database because Prisma can reset it.

Still in `server/`, verify the database URL points to your intended development database, then generate the Prisma client and apply the committed migrations.

```powershell
npx.cmd prisma validate
npx.cmd prisma generate
npx.cmd prisma migrate deploy
```

In terminal 2, install the frontend dependencies. Vite forwards `/api` requests to port 3000 by default. See the [client guide](client/README.md) for custom API settings.

```powershell
Set-Location client
npm.cmd ci
```

### Start the app

**Terminal 1** — From `server/`, start the API.

```powershell
npm.cmd run dev
```

Open [the health endpoint](http://localhost:3000/api/health). A working database connection returns `{"status":"ok"}`.

**Terminal 2** — From `client/`, start Vite.

```powershell
npm.cmd run dev
```

Open [Health Basics Tracker](http://localhost:5173) or the local URL printed by Vite. Create an account, add a reading, and open Reports. Keep both terminals running. Press Ctrl+C in each to stop.

For subsequent runs, start PostgreSQL and repeat just these two development commands in their respective folders.

### Troubleshooting

- **Prisma P1000** means PostgreSQL rejected the login. Check the username, password, host and port in `server/.env`. Percent-encode special characters in the password. Retry the migration if it failed, then restart the API.
- **Invalid settings** at startup can indicate a missing database URL or JWT secret. Check the named settings against the server template.
- **The frontend loads but requests fail.** Check the health endpoint first. If you changed the backend port, update the proxy target in [vite.config.js](client/vite.config.js) and restart Vite.

## Tests and build

| Folder | Command | Purpose |
| --- | --- | --- |
| `client/` | `npm.cmd test` | Run React Testing Library tests with Vitest |
| `client/` | `npm.cmd run build` | Build the production client in `client/dist/` |
| `server/` | `npm.cmd test` | Run authentication, reading and report integration tests |
| `server/` | `npm.cmd run test:watch` | Watch backend tests during development |
| `server/` | `npm.cmd start` | Run Express without Nodemon |

Before running backend tests, set `$env:TEST_DATABASE_URL` in PowerShell to a separate PostgreSQL database with the project migrations applied. Tests create and remove records. See the [API reference](docs/API.md) for endpoints and test details.

## Reading rules

Each account can record one reading per UTC date and time slot (fasting, before a meal, after a meal or bedtime). The [database migration](server/prisma/migrations/20261223000000_init/migration.sql) enforces whole numbers from 40 through 600 mg/dL and prevents duplicate slots. PostgreSQL stores the date as `DATE` and prevents deleting users who still have readings.

## Try the demo

After applying migrations, run `npm.cmd run seed` in `server/` with `NODE_ENV=development`. Each run creates a separate account with 247 synthetic readings over 62 UTC dates. Use the email and random password printed in that terminal to sign in. Today's bedtime slot is open so you can add, edit and delete a reading.

## Screenshots

[Dashboard](docs/screenshots/dashboard.png) | [Reading history](docs/screenshots/readings.png) | [Daily](docs/screenshots/daily.png) | [Month to date](docs/screenshots/mtd.png) | [Previous month](docs/screenshots/monthly.png)

![Dashboard with synthetic readings](docs/screenshots/dashboard.png)
