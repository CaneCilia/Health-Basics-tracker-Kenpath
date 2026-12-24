import { db } from './config/database.js'
import { env } from './config/env.js'
import { app } from './app.js'

await db.$queryRaw`SELECT 1`
const server = app.listen(env.PORT, () => console.log('Listening on port', env.PORT))

for (const signal of ['SIGTERM', 'SIGINT']) {
  process.once(signal, () => server.close(() => db.$disconnect()))
}
