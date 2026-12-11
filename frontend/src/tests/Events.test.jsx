
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import api from '../services/api'

vi.mock('../services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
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
    seats_available: 0,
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

    if (url === '/events') {
      return Promise.resolve({ data: events })
    }

    return Promise.reject(new Error('Unknown endpoint'))
  })
})

function renderDashboard() {
  return render(
    <MemoryRouter initialEntries={['/events']}>
      <App />
    </MemoryRouter>
  )
}

describe('Event Dashboard', () => {
  it('displays the upcoming events heading', async () => {
    renderDashboard()

    expect(
      await screen.findByRole('heading', {
        name: /upcoming events/i,
      })
    ).toBeInTheDocument()
  })

  it('displays events retrieved from the API', async () => {
    renderDashboard()

    expect(
      await screen.findByText('Music Festival')
    ).toBeInTheDocument()

    expect(
      screen.getByText('Tech Conference')
    ).toBeInTheDocument()
  })

  it('displays an event search field', async () => {
    renderDashboard()

    expect(
      await screen.findByPlaceholderText(/search events/i)
    ).toBeInTheDocument()
  })

  it('displays available seats', async () => {
    renderDashboard()

    expect(
      await screen.findByText(/100 seats available/i)
    ).toBeInTheDocument()
  })

  it('provides a ticket booking button', async () => {
    renderDashboard()

    expect(
      await screen.findByRole('button', {
        name: /book tickets/i,
      })
    ).toBeEnabled()
  })

  it('disables booking for sold-out events', async () => {
    renderDashboard()

    expect(
      await screen.findByRole('button', {
        name: /sold out/i,
      })
    ).toBeDisabled()
  })
})
