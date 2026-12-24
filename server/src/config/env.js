import dotenv from 'dotenv'
import { z } from 'zod'

dotenv.config({ quiet: true })
const settings = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  CLIENT_ORIGIN: z.url({ protocol: /^https?$/ }).default('http://localhost:5173'),
  JWT_SECRET: z.string().trim().min(32),
  JWT_EXPIRES_IN: z.string().regex(/^[1-9]\d{0,3}[smh]$/).default('15m'),
}).safeParse(process.env)

if (!settings.success) {
  throw new Error('Invalid settings: ' + settings.error.issues.map(i => i.path.join('.')).join(', '))
}
export const env = Object.freeze(settings.data)
