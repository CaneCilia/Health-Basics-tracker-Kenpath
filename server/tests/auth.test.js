import { randomUUID } from 'node:crypto'
import { afterAll, expect, test } from 'vitest'
import request from 'supertest'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

if (!process.env.TEST_DATABASE_URL) throw new Error('Set TEST_DATABASE_URL to a migrated test database')
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL
process.env.JWT_SECRET = randomUUID()
const { app } = await import('../src/app.js')
const { db } = await import('../src/config/database.js')

const api = request(app)
const credentials = () => ({ email: randomUUID() + '@example.com', password: randomUUID() })
const alice = credentials()
const bob = credentials()
const carol = credentials()
const dave = credentials()
const register = data => api.post('/api/auth/register').send(data)
const login = data => api.post('/api/auth/login').send(data)
const me = token => api.get('/api/auth/me').set('Authorization', 'Bearer ' + token)

afterAll(async () => {
  try {
    await db.user.deleteMany({ where: { email: { in: [alice.email, bob.email, carol.email, dave.email] } } })
  } finally {
    await db.$disconnect()
  }
})

test('health reports database readiness', async () => {
  await api.get('/api/health').expect(200, { status: 'ok' })
})

test('rejects invalid email, weak or truncated password and extra fields', async () => {
  for (const change of [{ email: 'bad' }, { password: 'short' }, { password: 'é'.repeat(37) }, { id: 1 }]) {
    await register({ ...alice, ...change }).expect(400)
  }
})

test('registration hashes passwords, normalizes email and isolates profiles', async () => {
  const a = (await register({ ...alice, email: alice.email.toUpperCase() }).expect(201)).body
  const b = (await register(bob).expect(201)).body
  expect(a.user).toEqual({ id: expect.any(Number), email: alice.email, createdAt: expect.any(String) })
  const stored = await db.user.findUniqueOrThrow({ where: { email: alice.email } })
  expect(await bcrypt.compare(alice.password, stored.passwordHash)).toBe(true)
  await register(alice).expect(409)
  const result = (await login(alice).expect(200)).body
  expect(result.user).toEqual(a.user)
  await me(result.token).query({ userId: b.user.id }).expect(200, { user: a.user })
  await me(b.token).expect(200, { user: b.user })
  await db.user.delete({ where: { id: b.user.id } })
  await me(b.token).expect(401)
}, 20000)

test('unknown account and wrong password give identical errors', async () => {
  await register(carol).expect(201)
  const invalid = await login({ ...carol, password: randomUUID() }).expect(401)
  await login(credentials()).expect(401, invalid.body)
})

test('rejects missing, malformed, forged and expired tokens', async () => {
  await api.get('/api/auth/me').expect(401)
  await me('invalid').expect(401)
  const options = { issuer: 'health-tracker', audience: 'health-api', subject: String((await register(dave).expect(201)).body.user.id) }
  await me(jwt.sign({}, randomUUID(), { ...options, expiresIn: 60 })).expect(401)
  await me(jwt.sign({}, process.env.JWT_SECRET, { ...options, expiresIn: -1 })).expect(401)
})
