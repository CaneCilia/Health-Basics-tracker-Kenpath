import { z } from 'zod'

const password = z.string().min(1).refine(value => Buffer.byteLength(value) <= 72)
export const loginSchema = z.strictObject({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  password,
})
export const registerSchema = loginSchema.extend({
  password: password.min(12),
})
