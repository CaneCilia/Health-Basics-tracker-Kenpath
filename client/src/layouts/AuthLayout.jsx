import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff, LockKeyhole } from 'lucide-react'
import Brand from '../components/common/Brand'
import Button from '../components/common/Button'
import Input from '../components/common/Input'
import Alert from '../components/common/Alert'
import useAuth from '../hooks/useAuth'
import { errorMessage } from '../utils/errors'

export default function AuthLayout({ register = false }) {
  const { user, notice, signIn } = useAuth()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [show, setShow] = useState(false)
  if (user) return <Navigate to="/" replace />
  async function submit(e) {
    e.preventDefault()
    const { email, password, confirm } = Object.fromEntries(
      new FormData(e.currentTarget),
    )
    if (register && new TextEncoder().encode(password).length > 72)
      return setError('Password must fit within 72 bytes.')
    if (register && password !== confirm)
      return setError('Passwords do not match.')
    setBusy(true)
    setError('')
    try {
      await signIn(register, { email: email.trim(), password })
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }
  return (
    <main className="auth">
      <aside>
        <Brand />
        <div className="intro">
          <h1>
            Glucose tracking,
            <br />
            <span>day by day.</span>
          </h1>
          <p>Record your readings and compare daily and monthly summaries.</p>
          <section className="sample panel">
            <div className="row">
              <strong>Daily glucose</strong>
              <small>Example · mg/dL</small>
            </div>
            <div className="bars">
              {[95, 124, 145, 107].map((n, i) => (
                <div key={n}>
                  <b>{n}</b>
                  <div style={{ height: n * 0.72 }} />
                  <small>
                    {['Fasting', 'Before meal', 'After meal', 'Bedtime'][i]}
                  </small>
                </div>
              ))}
            </div>
          </section>
        </div>
        <div className="actions">
          <LockKeyhole />
          Private to your account
        </div>
      </aside>
      <section>
        <Brand />
        <form onSubmit={submit}>
          <div>
            <h1>{register ? 'Create your account' : 'Welcome back'}</h1>
            <p>
              {register
                ? 'Start tracking your glucose readings.'
                : 'Sign in to Health Basics Tracker.'}
            </p>
          </div>
          <Alert>{error || notice}</Alert>
          <Input
            label="Email address"
            name="email"
            type="email"
            placeholder="Enter your email address"
            autoComplete="email"
            required
          />
          <div className="password">
            <Input
              label="Password"
              name="password"
              type={show ? 'text' : 'password'}
              autoComplete={register ? 'new-password' : 'current-password'}
              minLength={register ? 12 : 1}
              required
              hint={register ? 'Use at least 12 characters.' : ''}
            />
            <Button
              variant="icon"
              aria-label={show ? 'Hide password' : 'Show password'}
              onClick={() => setShow(!show)}
            >
              {show ? <EyeOff /> : <Eye />}
            </Button>
          </div>
          {register && (
            <Input
              label="Confirm password"
              name="confirm"
              type="password"
              autoComplete="new-password"
              required
            />
          )}
          <Button type="submit" disabled={busy}>
            {busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}
            <ArrowRight />
          </Button>
          <p>
            {register
              ? 'Already have an account?'
              : 'New to Health Basics Tracker?'}{' '}
            <Link to={register ? '/login' : '/register'}>
              {register ? 'Sign in' : 'Create account'}
            </Link>
          </p>
        </form>
      </section>
    </main>
  )
}
