# Sweety - Blood Glucose Tracker

Sweety lets you record up to four blood glucose readings per day, correct past entries and compare daily and monthly results. Each account has its own reading history. The React client connects to a Node.js and Express API backed by PostgreSQL and Prisma.

[Screenshots](#screenshots) | [Setup](#run-locally-on-windows) | [Demo](#try-the-demo) | [Tests](#tests-and-build) | [Notes](#notes)

## Features

- Register with an email and password, sign in and sign out. The server hashes passwords with bcrypt and authenticates requests with a JWT.
- Add, edit or delete readings. Browse history ten readings at a time, starting with the most recent date.
- Enter whole numbers from 40 to 600 mg/dL. The API rejects future dates. PostgreSQL enforces the value range and one reading per account, date and slot.
- Review the highest, lowest, average (one decimal place) and count for each period. Daily reports also show each slot and chart the recorded values. Empty periods show no readings.

## Reports

The selected date determines the reporting period. Both endpoints are included.

| Report | Date range | Example for 15 October 2026 |
| --- | --- | --- |
| Daily | Selected day | 15 October |
| Month to date | First day of the selected month through the selected day | 1-15 October |
| Monthly (Previous month) | Entire preceding calendar month | 1-30 September |

For more details on the application design, authentication, reading management and report generation, see the [architecture diagrams](docs/architecture/).

See the [API reference](docs/API.md) for request formats, validation and response examples.

## Screenshots

The screenshots show synthetic demo data. Select any image to view it at full size.

<p align="center">
  <a href="docs/screenshots/dashboard.png">
    <img src="docs/screenshots/dashboard.png" width="100%" alt="Dashboard showing today's glucose summary and recorded slots">
  </a>
  <br>
  <strong>Dashboard</strong>
</p>

<table>
  <tr>
    <th width="50%">Reading history</th>
    <th width="50%">Daily report</th>
  </tr>
  <tr>
    <td valign="top" align="center">
      <a href="docs/screenshots/readings.png"><img src="docs/screenshots/readings.png" width="100%" alt="Reading history with dates, glucose values and edit and delete actions"></a>
    </td>
    <td valign="top" align="center">
      <a href="docs/screenshots/daily.png"><img src="docs/screenshots/daily.png" width="100%" alt="Daily summary, readings by time slot and glucose chart"></a>
    </td>
  </tr>
  <tr>
    <th>Month to date</th>
    <th>Previous month</th>
  </tr>
  <tr>
    <td valign="top" align="center">
      <a href="docs/screenshots/mtd.png"><img src="docs/screenshots/mtd.png" width="100%" alt="Glucose statistics for December 1 through 25"></a>
    </td>
    <td valign="top" align="center">
      <a href="docs/screenshots/monthly.png"><img src="docs/screenshots/monthly.png" width="100%" alt="Glucose statistics for the full month of November"></a>
    </td>
  </tr>
</table>

## Run locally on Windows

Open two PowerShell terminals in the repository root, the folder containing this README. If you have already completed setup, skip to [Start the app](#start-the-app).

### Prerequisites

Install Node.js 24 or later with npm. Start PostgreSQL and make sure its command-line tools are on your PATH. If you already have separate development and test databases, use their connection details below.

### Create the databases

For a fresh local installation, run these commands in PowerShell. Replace `postgres` with your PostgreSQL administrator role if it differs. The first command prompts you to choose a password for the new application role.

```powershell
createuser -U postgres --pwprompt health_tracker_user
createdb -U postgres -O health_tracker_user health_basics_tracker
createdb -U postgres -O health_tracker_user health_basics_tracker_test
```

### Install dependencies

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

Open [the tracker](http://localhost:5173) or the local URL printed by Vite. Create an account, add a reading, and open Reports. Keep both terminals running. Press Ctrl+C in each to stop.

For subsequent runs, start PostgreSQL and repeat just these two development commands in their respective folders.

### Try the demo

After applying migrations, run `npm.cmd run seed` in `server/` with `NODE_ENV=development`. Each run creates a separate account with 247 synthetic readings over 62 UTC dates. Use the email and random password printed in that terminal to sign in. Today's bedtime slot is open so you can add, edit and delete a reading.

### Troubleshooting

- **Prisma P1000** means PostgreSQL rejected the login. Check the username, password, host and port in `server/.env`. Percent-encode special characters in the password. Retry the migration if it failed, then restart the API.
- **Invalid settings** at startup can indicate a missing database URL or JWT secret. Check the named settings against the server template.
- **The frontend loads but requests fail.** Check the health endpoint first. If you changed the backend port, update the proxy target in [vite.config.js](client/vite.config.js) and restart Vite.

## Tests and build

### Backend

Use a separate test database because the integration tests create and delete records. In a fresh PowerShell terminal at the repository root, replace `YOUR_PASSWORD` with the URL-encoded password for the application role. The temporary override applies migrations to the test database while preserving your development configuration.

```powershell
Set-Location server
$env:TEST_DATABASE_URL = "postgresql://health_tracker_user:YOUR_PASSWORD@localhost:5432/health_basics_tracker_test"
$previousUrl = $env:DATABASE_URL
try {
    $env:DATABASE_URL = $env:TEST_DATABASE_URL
    npx.cmd prisma migrate deploy
    if ($LASTEXITCODE -ne 0) { throw "Test database migration failed" }
    npm.cmd test
} finally {
    $env:DATABASE_URL = $previousUrl
}
```

The backend suite covers authentication, account isolation, reading validation and CRUD, concurrent duplicates, report boundaries, leap years and empty periods.

### Frontend

From the repository root in another terminal, run the React Testing Library suite and build the production client.

```powershell
Set-Location client
npm.cmd test
npm.cmd run build
```

The tests use mocked API responses. To check the full stack, sign in with the demo account, add today's missing reading and confirm the daily count increases to four. Edit its value, check the daily summary, then delete it and confirm the count returns to three.

## Notes

- **Dates.** The client and API use UTC to decide when a new day starts. A reading stores a calendar date and slot, so the exact measurement time is unknown.
- **Daily limit.** Four allowed slots and a database uniqueness constraint enforce the daily maximum, even when two requests arrive together. A fifth entry triggers the duplicate-slot message.
- **Current scope.** The interface still uses the name Health Basics Tracker. Registration collects email and password only. The current slots are Fasting, Before meal, After meal and Bedtime.
- **Next improvements.** Add a name field at registration and align the slots with Morning (fasting), After breakfast, After lunch and After dinner. Existing generic meal entries would need user confirmation before assigning them to specific meals. For longer histories, move pagination to the API and add a monthly trend chart.
