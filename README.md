# Health Basics Tracker

Health Basics Tracker is a web project for tracking personal health information.

**Project status** - The PostgreSQL schema and initial migration are ready. The client and API entry points are still empty.

## Set up the server

Use Node.js 24 or later with npm. From the directory containing this README, run

```sh
cd server
npm ci
npm ls --depth=0
```

`npm ci` installs the versions recorded in the lockfile. The last command lists the installed packages, including Express, Prisma, and the PostgreSQL driver.

The Prisma CLI, client, and PostgreSQL adapter are pinned to `7.10.1`. Keep `package-lock.json` in version control so `npm ci` installs the same dependency tree on each machine.

## Configure PostgreSQL

From `server/`, create `.env` from [.env.example](server/.env.example) only if it does not already exist. Set `DATABASE_URL` to your PostgreSQL database. If you use `SHADOW_DATABASE_URL` for development migrations, point it at a separate disposable database. Prisma can reset the shadow database.

[prisma.config.ts](server/prisma.config.ts) configures the Prisma CLI. The backend uses JavaScript. Validate the schema and generate the client with

```sh
npx prisma validate
npx prisma generate
```

To apply the [initial migration](server/prisma/migrations/20261223000000_init/migration.sql), confirm that `DATABASE_URL` points to the intended empty development database, then run `npx prisma migrate deploy`.

Each user has a unique email and can record one reading per date and time slot (fasting, before a meal, after a meal, or bedtime). PostgreSQL stores the reading date as `DATE`. The migration enforces whole numbers from 40 through 600 mg/dL with an integer column and the `glucose_value_range` check. Users with readings cannot be deleted.

## Server commands

Run these commands from `server/`.

| Command | Current behavior |
| --- | --- |
| `npm start` | Runs `src/server.js` and exits because the file is empty. |
| `npm run dev` | Starts Nodemon and watches for changes. No HTTP port opens yet. |
| `npm test` | Runs Vitest once. With no test files, it exits with a nonzero status. |
| `npm run test:watch` | Starts Vitest in watch mode. |

## Project layout

| Path | Purpose |
| --- | --- |
| [client/](client/) | Frontend scaffold with JSX entry files and a Vite configuration placeholder. The package manifest has no dependencies or scripts yet. |
| [server/src/](server/src/) | Express application and server entry points, with directories for routes, controllers, services, and middleware. |
| [server/prisma/](server/prisma/) | PostgreSQL schema, migrations, and an empty seed script. |
| [docs/](docs/) | Space for the [API reference](docs/API.md), architecture notes, and screenshots. |
