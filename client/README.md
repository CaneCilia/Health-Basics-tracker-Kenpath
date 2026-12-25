# Health Basics Tracker client

Run `npm ci` inside `client`, start the migrated Express server on port 3000, then run `npm run dev`. Vite proxies /api to Express. Copy .env.example to .env to override VITE_API_URL for a separate backend. Only put public settings in VITE_ variables.

Run `npm test` for the React Testing Library suite and `npm run build` to create dist. For deployment, serve /api from Express and route other non-file paths to index.html for React Router.

The client stores a bearer token in sessionStorage and checks /auth/me on reload. Dates follow UTC. The readings page displays ten results per page from the full API list. Daily reports chart recorded slots. Monthly reports show aggregate statistics for the previous calendar month.
