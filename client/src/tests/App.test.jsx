import { beforeEach, expect, test, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import { api, sessionKey } from '../services/api'
import { today } from '../utils/date'

const user = { email: 'reader@example.com', id: 1 }
const item = {
  id: 4,
  readingDate: today(),
  valueMgDl: 120,
  timeSlot: 'FASTING',
}
const daily = {
  date: today(),
  type: 'daily',
  startDate: today(),
  endDate: today(),
  total: 1,
  average: 120,
  highest: 120,
  lowest: 120,
  slots: { FASTING: 120 },
}
const send = vi.fn()
beforeEach(() => {
  send.mockReset()
  api.defaults.adapter = async (config) => {
    const data = await send(config)
    return { data, config, status: 200, headers: {} }
  }
})
function mount(path = '/', signed = true) {
  if (signed) sessionStorage.setItem(sessionKey, 'saved')
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
  return userEvent.setup()
}
const button = (name) => screen.findByRole('button', { name })
test('protects private pages without a session', async () => {
  mount('/reports', false)
  expect(await button('Sign in')).toBeVisible()
  expect(send).not.toHaveBeenCalled()
})
test('logs in, displays one decimal and clears session on logout', async () => {
  send
    .mockResolvedValueOnce({ user, token: 'new' })
    .mockResolvedValue({ report: daily })
  const ui = mount('/login', false)
  await ui.type(screen.getByLabelText('Email address'), user.email)
  await ui.type(screen.getByLabelText('Password'), 'a long password')
  await ui.click(await button('Sign in'))
  expect(await screen.findByText('120.0')).toBeVisible()
  expect(send.mock.calls[1][0].headers.Authorization).toBe('Bearer new')
  expect(screen.getAllByText('Not recorded')).toHaveLength(3)
  await ui.click(await button('Sign out'))
  expect(sessionStorage.getItem(sessionKey)).toBeNull()
})
test('rejects mismatched registration passwords', async () => {
  const ui = mount('/register', false)
  await ui.type(screen.getByLabelText('Email address'), user.email)
  await ui.type(screen.getByLabelText('Password'), 'a long password')
  await ui.type(screen.getByLabelText('Confirm password'), 'different')
  await ui.click(await button('Create account'))
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Passwords do not match',
  )
  expect(send).not.toHaveBeenCalled()
})
test('expires a rejected token', async () => {
  send.mockImplementation((config) =>
    Promise.reject({ config, response: { status: 401 } }),
  )
  mount()
  expect(await screen.findByRole('alert')).toHaveTextContent('expired')
  expect(sessionStorage.getItem(sessionKey)).toBeNull()
})
test('submits numeric readings and keeps duplicate errors visible', async () => {
  send
    .mockResolvedValueOnce({ user })
    .mockResolvedValueOnce({ readings: [] })
    .mockRejectedValueOnce({
      response: { status: 409, data: { error: 'Slot already recorded' } },
    })
  const ui = mount('/readings')
  await ui.click(await button('Add reading'))
  const input = screen.getByRole('spinbutton')
  await ui.type(input, '39')
  expect(input).toBeInvalid()
  await ui.clear(input)
  await ui.type(input, '100')
  await ui.click(await button('Save reading'))
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Slot already recorded',
  )
  expect(JSON.parse(send.mock.calls[2][0].data).valueMgDl).toBe(100)
})
test.each([
  ['Edit reading', 'Save reading', 'patch'],
  ['Delete reading', 'Delete', 'delete'],
])(
  '%s requires confirmation and refreshes the list',
  async (action, confirm, method) => {
    send
      .mockResolvedValueOnce({ user })
      .mockResolvedValueOnce({ readings: [item] })
      .mockResolvedValueOnce({})
      .mockResolvedValue({ readings: [] })
    const ui = mount('/readings')
    await ui.click(await button(action))
    expect(send).toHaveBeenCalledTimes(2)
    await ui.click(await button(confirm))
    await screen.findByText(/No readings yet/)
    expect(send.mock.calls[2][0]).toMatchObject({ url: '/readings/4', method })
  },
)
test.each([
  ['Previous month', 'monthly'],
  ['Month to date', 'mtd'],
])('selects %s and renders empty data', async (label, type) => {
  send
    .mockResolvedValueOnce({ user })
    .mockResolvedValueOnce({ report: daily })
    .mockResolvedValue({
      report: {
        type,
        startDate: today(),
        endDate: today(),
        total: 0,
        message: 'No records',
      },
    })
  const ui = mount('/reports')
  await screen.findByText('120.0')
  await ui.click(await button(label))
  expect(await screen.findByText('No records')).toBeVisible()
  expect(send.mock.calls[2][0].params).toEqual({ type, date: today() })
  expect(screen.getAllByText('—')).toHaveLength(3)
})
test('retries failed reading requests', async () => {
  send
    .mockResolvedValueOnce({ user })
    .mockRejectedValueOnce(new Error())
    .mockResolvedValue({ readings: [] })
  const ui = mount('/readings')
  await ui.click(await button('Try again'))
  await waitFor(() => expect(screen.getByText(/No readings yet/)).toBeVisible())
})
test('paginates reading history in groups of ten', async () => {
  const readings = Array.from({ length: 11 }, (_, i) => ({
    ...item,
    id: i + 1,
    valueMgDl: 100 + i,
  }))
  send.mockResolvedValueOnce({ user }).mockResolvedValue({ readings })
  const ui = mount('/readings')
  await ui.click(await button('Next'))
  expect(screen.getByText('110')).toBeVisible()
  expect(screen.queryByText('100')).toBeNull()
  await ui.click(await button('Previous'))
  expect(screen.getByText('100')).toBeVisible()
})
