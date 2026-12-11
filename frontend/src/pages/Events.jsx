
import { useEffect, useState } from 'react'
import {
  Search,
  CalendarDays,
  SlidersHorizontal,
  CheckCircle,
} from 'lucide-react'

import Navbar from '../components/Navbar'
import EventCard from '../components/EventCard'
import BookingModal from '../components/BookingModal'

import {
  getEvents,
  searchEvents,
} from '../services/eventService'

import { getErrorMessage } from '../services/authService'

const initialFilters = {
  name: '',
  venue: '',
  category: '',
  start_date: '',
  end_date: '',
  min_price: '',
  max_price: '',
}

export default function Events() {
  const [events, setEvents] = useState([])
  const [filters, setFilters] = useState(initialFilters)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [selectedEvent, setSelectedEvent] = useState(null)

  async function loadEvents() {
    setLoading(true)
    setError('')

    try {
      const data = await getEvents()
      setEvents(data)
    } catch (error) {
      setError(getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadEvents()
  }, [])

  function handleChange(e) {
    const { name, value } = e.target

    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  async function handleSearch(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const params = { ...filters }

      if (params.start_date) {
        params.start_date = new Date(
          `${params.start_date}T00:00:00`
        ).toISOString()
      }

      if (params.end_date) {
        params.end_date = new Date(
          `${params.end_date}T23:59:59.999`
        ).toISOString()
      }

      const data = await searchEvents(params)
      setEvents(data)

    } catch (error) {
      setError(getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  function resetFilters() {
    setFilters(initialFilters)
    loadEvents()
  }

  function handleBookingSuccess(booking) {
    setSelectedEvent(null)

    setSuccess(
      `Booking successful! ${booking.tickets} ticket(s) confirmed.`
    )

    setEvents((previous) =>
      previous.map((event) =>
        event.id === booking.event_id
          ? booking.event
          : event
      )
    )
  }

  const inputClass = `w-full border border-slate-300
    rounded-lg px-3 py-3 text-sm outline-none
    focus:ring-2 focus:ring-violet-500`

  return (
    <div className="min-h-screen bg-slate-50">

      <Navbar />

      <main className="max-w-7xl mx-auto px-5 py-8">

        <section className="bg-gradient-to-r
          from-indigo-900 via-violet-700 to-purple-500
          rounded-2xl text-white p-8 md:p-12 mb-8">

          <p className="text-violet-200 text-sm
            font-medium uppercase tracking-widest mb-3">

            Discover. Book. Experience.

          </p>

          <h1 className="text-3xl md:text-5xl
            font-bold leading-tight">

            Discover your next experience

          </h1>

          <p className="mt-4 text-violet-100 max-w-xl">

            Explore exciting events, book your tickets
            and make unforgettable memories.

          </p>

        </section>

        {success && (
          <div role="status"
            className="flex items-center gap-3
              bg-green-50 border border-green-200
              text-green-700 p-4 rounded-xl mb-6">

            <CheckCircle size={22} />

            {success}

            <button
              onClick={() => setSuccess('')}
              className="ml-auto font-semibold"
            >
              Dismiss
            </button>

          </div>
        )}

        <section className="bg-white border
          border-slate-200 rounded-2xl p-5 mb-8">

          <h2 className="flex items-center gap-2
            font-bold text-lg mb-4">

            <SlidersHorizontal size={20}
              className="text-violet-600" />

            Find Events

          </h2>

          <form onSubmit={handleSearch}>

            <div className="relative mb-4">

              <Search size={20}
                className="absolute left-4 top-3.5
                  text-slate-400" />

              <input
                name="name"
                aria-label="Search events"
                placeholder="Search events..."
                value={filters.name}
                onChange={handleChange}
                className={`${inputClass} pl-12`}
              />

            </div>

            <div className="grid grid-cols-1
              sm:grid-cols-2 lg:grid-cols-3 gap-4">

              <div>
                <label htmlFor="venue"
                  className="text-sm font-medium block mb-1">
                  Venue
                </label>

                <input
                  id="venue"
                  name="venue"
                  placeholder="Enter city or venue"
                  value={filters.venue}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="category"
                  className="text-sm font-medium block mb-1">
                  Category
                </label>

                <input
                  id="category"
                  name="category"
                  placeholder="Music, Sports, Technology..."
                  value={filters.category}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="start_date"
                  className="text-sm font-medium block mb-1">
                  From Date
                </label>

                <input
                  id="start_date"
                  type="date"
                  name="start_date"
                  value={filters.start_date}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="end_date"
                  className="text-sm font-medium block mb-1">
                  To Date
                </label>

                <input
                  id="end_date"
                  type="date"
                  name="end_date"
                  value={filters.end_date}
                  min={filters.start_date || undefined}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="min_price"
                  className="text-sm font-medium block mb-1">
                  Minimum Price
                </label>

                <input
                  id="min_price"
                  type="number"
                  name="min_price"
                  min="0"
                  step="0.01"
                  placeholder="₹0"
                  value={filters.min_price}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="max_price"
                  className="text-sm font-medium block mb-1">
                  Maximum Price
                </label>

                <input
                  id="max_price"
                  type="number"
                  name="max_price"
                  min={filters.min_price || 0}
                  step="0.01"
                  placeholder="Maximum price"
                  value={filters.max_price}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

            </div>

            <div className="flex flex-wrap gap-3 mt-5">

              <button
                type="submit"
                disabled={loading}
                className="bg-violet-600
                  hover:bg-violet-700 text-white
                  px-6 py-3 rounded-lg font-semibold
                  disabled:opacity-50"
              >
                Search Events
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={resetFilters}
                className="border border-slate-300
                  px-6 py-3 rounded-lg text-slate-600
                  hover:bg-slate-100 disabled:opacity-50"
              >
                Reset Filters
              </button>

            </div>

          </form>

        </section>

        <div className="flex items-center
          justify-between mb-5">

          <h2 className="text-2xl font-bold">
            Upcoming Events
          </h2>

          <span className="text-sm text-slate-500">
            {events.length} events found
          </span>

        </div>

        {error && (
          <div role="alert"
            className="bg-red-50 text-red-700
              border border-red-200 rounded-xl p-4 mb-5">
            {error}
          </div>
        )}

        {loading ? (

          <div className="text-center py-16 text-slate-500">
            Loading events...
          </div>

        ) : events.length === 0 ? (

          <div className="bg-white border
            border-slate-200 rounded-2xl
            text-center py-16">

            <CalendarDays size={50}
              className="mx-auto text-slate-300 mb-4" />

            <h3 className="text-xl font-bold">
              No events found
            </h3>

            <p className="text-slate-500 mt-2">
              Try changing your search filters
              or check back later.
            </p>

          </div>

        ) : (

          <div className="grid grid-cols-1
            sm:grid-cols-2 lg:grid-cols-3 gap-6">

            {events.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onBook={setSelectedEvent}
              />
            ))}

          </div>

        )}

      </main>

      {selectedEvent && (
        <BookingModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onSuccess={handleBookingSuccess}
        />
      )}

    </div>
  )
}
