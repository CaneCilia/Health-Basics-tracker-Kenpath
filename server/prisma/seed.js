import { randomUUID } from 'node:crypto'
import bcrypt from 'bcrypt'
import { db } from '../src/config/database.js'
import { env } from '../src/config/env.js'

try {
  if (env.NODE_ENV !== 'development') throw new Error('Demo data requires development mode')
  const email = 'demo-' + randomUUID().slice(0, 8) + '@example.com'
  const password = randomUUID()
  const today = new Date()
  today.setUTCHours(0, 0, 0, 0)
  const readings = []
  for (let offset = 0; offset < 62; offset++) {
    const readingDate = new Date(today.getTime() - offset * 86400000)
    const slots = ['FASTING', 'BEFORE_MEAL', 'AFTER_MEAL', 'BEDTIME']
    for (const [index, timeSlot] of slots.entries()) {
      if (!offset && timeSlot === 'BEDTIME') continue
      const valueMgDl = [88, 99, 128, 101][index] + (offset * 7 + index * 3) % 17
      readings.push({ readingDate, timeSlot, valueMgDl })
    }
  }
  await db.user.create({ data: {
    email, passwordHash: await bcrypt.hash(password, 12),
    readings: { createMany: { data: readings } },
  } })
  console.log('Demo login:', email, password)
} finally {
  await db.$disconnect()
}
