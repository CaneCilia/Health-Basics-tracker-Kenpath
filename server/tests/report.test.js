import { randomUUID } from 'node:crypto'
import { afterAll, beforeAll, expect, test } from 'vitest'
import request from 'supertest'

if (!process.env.TEST_DATABASE_URL) throw new Error('Set TEST_DATABASE_URL to a migrated test database')
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL
process.env.JWT_SECRET = randomUUID()
const { app } = await import('../src/app.js')
const { db } = await import('../src/config/database.js')
const api = request(app)
const path = '/api/reports'
const emails = [randomUUID() + '@example.com', randomUUID() + '@example.com']
const users = { email: { in: emails } }
let alice, bob

async function register(email) {
  const { body } = await api.post('/api/auth/register').send({ email, password: randomUUID() }).expect(201)
  return body
}

beforeAll(async () => {
  alice = await register(emails[0])
  bob = await register(emails[1])
  const row = (date, valueMgDl, timeSlot = 'FASTING', account = alice) => ({
    userId: account.user.id, readingDate: new Date(date), valueMgDl, timeSlot,
  })
  await db.glucoseReading.createMany({ data: [
    row('2023-12-31', 70), row('2024-01-31', 80),
    row('2024-02-01', 100), row('2024-02-29', 140),
    row('2024-03-01', 110), row('2024-03-23', 112),
    row('2024-03-24', 95), row('2024-03-24', 145, 'AFTER_MEAL'),
    row('2024-03-24', 121, 'BEFORE_MEAL'), row('2024-03-25', 200),
    row('2024-03-24', 600, 'FASTING', bob),
  ] })
}, 20000)

afterAll(async () => {
  try {
    await db.glucoseReading.deleteMany({ where: { user: users } })
    await db.user.deleteMany({ where: users })
  } finally {
    await db.$disconnect()
  }
})

function query(type = 'daily', date = '2024-03-24', account = alice) {
  return api.get(path).query({ type, date }).set('Authorization', 'Bearer ' + account.token)
}

async function report(...args) {
  const { body } = await query(...args).expect(200).expect('Cache-Control', 'no-store')
  return body.report
}

test('daily includes only the selected date', async () => {
  expect(await report()).toMatchObject({
    startDate: '2024-03-24', endDate: '2024-03-24',
    slots: { FASTING: 95, BEFORE_MEAL: 121, AFTER_MEAL: 145 },
  })
})

test('MTD includes both boundaries and excludes later dates', async () => {
  expect(await report('mtd')).toMatchObject({
    startDate: '2024-03-01', endDate: '2024-03-24', total: 5, average: 116.6,
  })
})

test('monthly includes the entire previous month', async () => {
  expect(await report('monthly', '2024-04-01')).toMatchObject({
    startDate: '2024-03-01', endDate: '2024-03-31', total: 6, highest: 200,
  })
})

test.each([['highest', 145], ['lowest', 95], ['average', 120.3], ['total', 3]])(
  'computes %s', async (key, expected) => {
    expect((await report())[key]).toBe(expected)
  },
)

test('empty report has null statistics, zero count and a message', async () => {
  expect(await report('daily', '2024-03-02')).toMatchObject({
    highest: null, lowest: null, average: null, total: 0, message: expect.stringMatching(/no readings/i),
    slots: { FASTING: null, BEFORE_MEAL: null, AFTER_MEAL: null, BEDTIME: null },
  })
})

test('missing daily slot is null', async () => {
  expect((await report()).slots.BEDTIME).toBeNull()
})

test('January selects December of the prior year', async () => {
  expect(await report('monthly', '2024-01-31')).toMatchObject({
    startDate: '2023-12-01', endDate: '2023-12-31', total: 1, average: 70,
  })
})

test('March includes February 29 in leap years', async () => {
  expect(await report('monthly', '2024-03-31')).toMatchObject({
    startDate: '2024-02-01', endDate: '2024-02-29', total: 2, average: 120,
  })
})

test('invalid report type', async () => { await query('weekly').expect(400) })
test('invalid date', async () => { await query('daily', '2023-02-29').expect(400) })
test('future date', async () => { await query('monthly', '9999-12-31').expect(400) })
test('missing JWT', async () => {
  await api.get(path).query({ type: 'daily', date: '2024-03-24' }).expect(401)
})

test('reports isolate accounts across all periods', async () => {
  for (const type of ['daily', 'mtd', 'monthly']) {
    const date = type === 'monthly' ? '2024-04-01' : '2024-03-24'
    expect(await report(type, date, bob)).toMatchObject({ highest: 600, lowest: 600, total: 1 })
    expect((await report(type, date, alice)).highest).toBeLessThan(600)
  }
})
