
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
} from 'vitest'

import {
  render,
  screen,
  fireEvent,
} from '@testing-library/react'

import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import api from '../services/api'

vi.mock('../services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}))

const events = [
  {
    id: 1,
    event_code: 'EVT001',
    name: 'Music Festival',
    venue: 'Bhubaneswar',
    category: 'Music',
    date_time: '2099-12-20T18:00:00Z',
    ticket_price: '500.00',
    seats_available: 100,
  },
  {
    id: 2,
    event_code: 'EVT002',
    name: 'Tech Conference',
    venue: 'Bangalore',
    category: 'Technology',
    date_time: '2099-12-25T10:00:00Z',
    ticket_price: '1000.00',
    seats_available: 50,
  },
]

let role

beforeEach(() => {
  vi.resetAllMocks()

  role = 'admin'

  localStorage.clear()
  localStorage.setItem(
    'eventhub_token',
    'admin-test-token'
  )

  api.get.mockImplementation((url) => {
    if (url === '/auth/me') {
      return Promise.resolve({
        data: {
          id: 1,
          name: 'Test Admin',
          email: 'admin@example.com',
          role,
        },
      })
    }

    if (url === '/events') {
      return Promise.resolve({
        data: events,
      })
    }

    return Promise.reject(
      new Error('Unknown endpoint')
    )
  })
})

afterEach(() => {
  localStorage.clear()
})

function renderAdmin() {
  return render(
    <MemoryRouter initialEntries={['/admin']}>
      <App />
    </MemoryRouter>
  )
}

describe('Admin Dashboard', () => {
  it('displays the admin dashboard heading', async () => {
    renderAdmin()

    expect(
      await screen.findByRole('heading', {
        name: /^admin dashboard$/i,
      })
    ).toBeInTheDocument()
  })

  it('displays events retrieved from the API', async () => {
    renderAdmin()

    expect(
      await screen.findByText('Music Festival')
    ).toBeInTheDocument()

    expect(
      screen.getByText('Tech Conference')
    ).toBeInTheDocument()
  })

  it('provides a create event button', async () => {
    renderAdmin()

    expect(
      await screen.findByRole('button', {
        name: /^create event$/i,
      })
    ).toBeEnabled()
  })

  it('provides edit buttons for events', async () => {
    renderAdmin()

    const buttons = await screen.findAllByRole(
      'button',
      { name: /^edit event$/i }
    )

    expect(buttons).toHaveLength(2)
  })

  it('provides delete buttons for events', async () => {
    renderAdmin()

    const buttons = await screen.findAllByRole(
      'button',
      { name: /^delete event$/i }
    )

    expect(buttons).toHaveLength(2)
  })

  it('provides add seats buttons', async () => {
    renderAdmin()

    const buttons = await screen.findAllByRole(
      'button',
      { name: /^add seats$/i }
    )

    expect(buttons).toHaveLength(2)
  })

  it('opens the create event form', async () => {
    renderAdmin()

    fireEvent.click(
      await screen.findByRole('button', {
        name: /^create event$/i,
      })
    )

    expect(
      await screen.findByLabelText(/^event code$/i)
    ).toBeInTheDocument()

    expect(
      screen.getByLabelText(/^event name$/i)
    ).toBeInTheDocument()

    expect(
      screen.getByLabelText(/^venue$/i)
    ).toBeInTheDocument()

    expect(
      screen.getByLabelText(/^category$/i)
    ).toBeInTheDocument()

    expect(
      screen.getByLabelText(/^ticket price$/i)
    ).toBeInTheDocument()

    expect(
      screen.getByLabelText(/^available seats$/i)
    ).toBeInTheDocument()
  })

  it('opens the add seats form', async () => {
    renderAdmin()

    const buttons = await screen.findAllByRole(
      'button',
      { name: /^add seats$/i }
    )

    fireEvent.click(buttons[0])

    expect(
      await screen.findByLabelText(
        /^additional seats$/i
      )
    ).toBeInTheDocument()
  })

  it('opens a delete confirmation dialog', async () => {
    renderAdmin()

    const buttons = await screen.findAllByRole(
      'button',
      { name: /^delete event$/i }
    )

    fireEvent.click(buttons[0])

    expect(
      await screen.findByRole('button', {
        name: /^confirm delete$/i,
      })
    ).toBeInTheDocument()
  })

  it('prevents normal users from accessing admin pages', async () => {
    role = 'user'

    renderAdmin()

    expect(
      await screen.findByRole('heading', {
        name: /^upcoming events$/i,
      })
    ).toBeInTheDocument()

    expect(
      screen.queryByRole('heading', {
        name: /^admin dashboard$/i,
      })
    ).not.toBeInTheDocument()
  })
})
