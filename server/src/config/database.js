import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client'
import { env } from './env.js'

const adapter = new PrismaPg({ connectionString: env.DATABASE_URL, connectionTimeoutMillis: 5000 }, { schema: new URL(env.DATABASE_URL).searchParams.get('schema') || 'public' })
export const db = new PrismaClient({ adapter })
