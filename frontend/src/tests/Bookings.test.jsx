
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
  within,
} from '@testing-library/react'

import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import api from '../services/api'

vi.mock('../services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}))

const bookings = [
  {
    id: 1,
    user_id: 1,
    event_id: 1,
    tickets: 2,
    total_price: '1000.00',
    booked_at: '2026-12-11T10:00:00Z',
    status: 'confirmed',
    event: {
      id: 1,
      event_code: 'EVT001',
      name: 'Music Festival',
      venue: 'Bhubaneswar',
      category: 'Music',
      date_time: '2099-12-20T18:00:00Z',
      ticket_price: '500.00',
      seats_available: 98,
    },
  },
  {
    id: 2,
    user_id: 1,
    event_id: 2,
    tickets: 1,
    total_price: '800.00',
    booked_at: '2026-12-11T10:00:00Z',
    status: 'cancelled',
    event: {
      id: 2,
      event_code: 'EVT002',
      name: 'Tech Conference',
      venue: 'Bangalore',
      category: 'Technology',
      date_time: '2099-12-25T10:00:00Z',
      ticket_price: '800.00',
      seats_available: 50,
    },
  },
]

beforeEach(() => {
  vi.clearAllMocks()

  localStorage.clear()
  localStorage.setItem('eventhub_token', 'test-token')

  api.get.mockImplementation((url) => {
    if (url === '/auth/me') {
      return Promise.resolve({
        data: {
          id: 1,
          name: 'Test User',
          email: 'user@example.com',
          role: 'user',
        },
      })
    }

    if (url === '/bookings/me') {
      return Promise.resolve({
        data: bookings,
      })
    }

    return Promise.reject(
      new Error('Unknown endpoint')
    )
  })

  api.post.mockImplementation((url) => {
    if (url === '/bookings/1/cancel') {
      return Promise.resolve({
        data: {
          ...bookings[0],
          status: 'cancelled',
        },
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

function renderBookings() {
  return render(
    <MemoryRouter initialEntries={['/bookings']}>
      <App />
    </MemoryRouter>
  )
}

describe('My Bookings Page', () => {
  it('displays the My Bookings heading', async () => {
    renderBookings()

    expect(
      await screen.findByRole('heading', {
        name: /^my bookings$/i,
      })
    ).toBeInTheDocument()
  })

  it('displays bookings retrieved from the API', async () => {
    renderBookings()

    expect(
      await screen.findByText('Music Festival')
    ).toBeInTheDocument()

    expect(
      screen.getByText('Tech Conference')
    ).toBeInTheDocument()
  })

  it('displays the booked ticket quantity', async () => {
    renderBookings()

    expect(
      await screen.findByText(/^2 tickets$/i)
    ).toBeInTheDocument()
  })

  it('displays the total booking price', async () => {
    renderBookings()

    expect(
      await screen.findByText('₹1,000.00')
    ).toBeInTheDocument()
  })

  it('displays confirmed and cancelled statuses', async () => {
    renderBookings()

    expect(
      await screen.findByText(/^confirmed$/i)
    ).toBeInTheDocument()

    expect(
      screen.getByText(/^cancelled$/i)
    ).toBeInTheDocument()
  })

  it('allows cancellation of confirmed bookings', async () => {
    renderBookings()

    expect(
      await screen.findByRole('button', {
        name: /^cancel booking$/i,
      })
    ).toBeEnabled()
  })

  it('does not allow cancellation of cancelled bookings', async () => {
    renderBookings()

    const card = await screen.findByRole('article', {
      name: /tech conference/i,
    })

    expect(
      within(card).queryByRole('button', {
        name: /^cancel booking$/i,
      })
    ).not.toBeInTheDocument()
  })

  it('cancels a booking after confirmation', async () => {
    renderBookings()

    fireEvent.click(
      await screen.findByRole('button', {
        name: /^cancel booking$/i,
      })
    )

    fireEvent.click(
      await screen.findByRole('button', {
        name: /^confirm cancellation$/i,
      })
    )

    expect(
      await screen.findByText(
        /booking cancelled successfully/i
      )
    ).toBeInTheDocument()

    expect(api.post).toHaveBeenCalledWith(
      '/bookings/1/cancel'
    )
  })
})
