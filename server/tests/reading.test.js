import { randomUUID } from 'node:crypto'
import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest'
import request from 'supertest'

if (!process.env.TEST_DATABASE_URL) throw new Error('Set TEST_DATABASE_URL to a migrated test database')
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL
process.env.JWT_SECRET = randomUUID()
const { app } = await import('../src/app.js')
const { db } = await import('../src/config/database.js')

const api = request(app)
const path = '/api/readings'
const data = { valueMgDl: 105, timeSlot: 'FASTING', readingDate: '2024-02-29' }
const emails = [randomUUID() + '@example.com', randomUUID() + '@example.com']
const users = { email: { in: emails } }
let alice, bob

async function register(email) {
  const { body } = await api.post('/api/auth/register').send({ email, password: randomUUID() }).expect(201)
  return 'Bearer ' + body.token
}

beforeAll(async () => {
  alice = await register(emails[0])
  bob = await register(emails[1])
}, 20000)

async function clearReadings() {
  await db.glucoseReading.deleteMany({ where: { user: users } })
}

beforeEach(clearReadings)
afterAll(async () => {
  try {
    await clearReadings()
    await db.user.deleteMany({ where: users })
  } finally {
    await db.$disconnect()
  }
})

function create(changes = {}, auth = alice) {
  return api.post(path).set('Authorization', auth).send({ ...data, ...changes })
}

async function ownPath() {
  const { body } = await create().expect(201)
  return path + '/' + body.reading.id
}

test.each([105, 40, 600])('creates a reading of %i', async valueMgDl => {
  const { body } = await create({ valueMgDl }).expect(201)
  expect(body.reading).toMatchObject({ ...data, valueMgDl })
})

test.each([
  ['low', { valueMgDl: 39 }],
  ['high', { valueMgDl: 601 }],
  ['decimal', { valueMgDl: 99.5 }],
  ['missing field', { readingDate: undefined }],
  ['unknown slot', { timeSlot: 'LUNCH' }],
  ['future date', { readingDate: '9999-12-31' }],
  ['invalid calendar date', { readingDate: '2023-02-29' }],
])('rejects %s', async (_, changes) => {
  const { body } = await create(changes).expect(400)
  expect(body.error).toEqual(expect.any(String))
})

test('rejects a duplicate date and slot even under concurrent requests', async () => {
  const results = await Promise.all([create(), create()])
  expect(results.map(r => r.status).sort()).toEqual([201, 409])
})

test('accepts four distinct slots on one day', async () => {
  for (const timeSlot of ['FASTING', 'BEFORE_MEAL', 'AFTER_MEAL', 'BEDTIME']) {
    await create({ timeSlot }).expect(201)
  }
})

test('lists and retrieves only own readings', async () => {
  const url = await ownPath()
  await create({ valueMgDl: 200 }, bob).expect(201)
  const { body } = await api.get(url).set('Authorization', alice).expect(200)
  expect(body.reading).toMatchObject(data)
  await api.get(path).set('Authorization', alice).expect(200, { readings: [body.reading] })
})

test('updates a reading and preserves omitted fields', async () => {
  const url = await ownPath()
  await api.patch(url).set('Authorization', alice).send({ valueMgDl: 111 }).expect(200)
  const { body } = await api.get(url).set('Authorization', alice).expect(200)
  expect(body.reading).toMatchObject({ ...data, valueMgDl: 111 })
})

test('rejects an update to an occupied slot', async () => {
  const url = await ownPath()
  await create({ timeSlot: 'BEDTIME' }).expect(201)
  await api.patch(url).set('Authorization', alice).send({ timeSlot: 'BEDTIME' }).expect(409)
})

test('deletes own reading', async () => {
  const url = await ownPath()
  await api.delete(url).set('Authorization', alice).expect(200)
  await api.get(url).set('Authorization', alice).expect(404)
})

test.each(['get', 'patch', 'delete'])('hides another account’s reading on %s', async method => {
  const url = await ownPath()
  const req = api[method](url).set('Authorization', bob)
  if (method === 'patch') req.send({ valueMgDl: 150 })
  await req.expect(404)
  const { body } = await api.get(url).set('Authorization', alice).expect(200)
  expect(body.reading).toMatchObject(data)
})

test('all routes require a JWT', async () => {
  const url = path + '/1'
  for (const req of [api.post(path), api.get(path), api.get(url), api.patch(url), api.delete(url)]) {
    await req.expect(401)
  }
})

test('rejects owner overrides, empty updates and invalid changes', async () => {
  await create({ userId: 1 }).expect(400)
  const url = await ownPath()
  for (const change of [{}, { userId: 1 }, { valueMgDl: 39 }, { readingDate: '9999-01-01' }]) {
    await api.patch(url).set('Authorization', alice).send(change).expect(400)
  }
})
