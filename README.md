# Health Basics Tracker

Health Basics Tracker is a web project for tracking personal health information.

**Project status** — Initial scaffold. You can install and inspect the server dependencies. The client, API, and database schema are still empty, so there is no running application yet.

## Set up the server

Use Node.js 24 or later with npm. From the directory containing this README, run

```sh
cd server
npm ci
npm ls --depth=0
```

`npm ci` installs the versions recorded in the lockfile. The last command lists the installed packages, including Express, Prisma, and the PostgreSQL driver.

You can complete these steps without a database. The environment templates are empty, and the server does not read any configuration yet.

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
| [server/prisma/](server/prisma/) | Placeholders for the PostgreSQL schema and seed script. |
| [docs/](docs/) | Space for the [API reference](docs/API.md), architecture notes, and screenshots. |
