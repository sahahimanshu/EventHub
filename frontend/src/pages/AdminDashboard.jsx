
import { useEffect, useState } from 'react'

import {
  CalendarDays,
  Users,
  Ticket,
  Plus,
  Pencil,
  Trash2,
  CheckCircle,
  MapPin,
  RefreshCw,
} from 'lucide-react'

import Navbar from '../components/Navbar'
import EventForm from '../components/EventForm'
import AddSeatsModal from '../components/AddSeatsModal'
import DeleteEventModal from '../components/DeleteEventModal'

import { getEvents } from '../services/eventService'
import { getErrorMessage } from '../services/authService'

export default function AdminDashboard() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [modal, setModal] = useState(null)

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

  const totalSeats = events.reduce(
    (total, event) => total + event.seats_available,
    0
  )

  const soldOutEvents = events.filter(
    (event) => event.seats_available === 0
  ).length

  const stats = [
    {
      label: 'Upcoming Events',
      value: events.length,
      icon: CalendarDays,
      color: 'text-violet-700',
      background: 'bg-violet-100',
    },
    {
      label: 'Available Seats',
      value: totalSeats,
      icon: Users,
      color: 'text-green-700',
      background: 'bg-green-100',
    },
    {
      label: 'Sold Out Events',
      value: soldOutEvents,
      icon: Ticket,
      color: 'text-red-700',
      background: 'bg-red-100',
    },
  ]

  function handleSuccess(event, message) {
    setModal(null)
    setSuccess(message)
    loadEvents()
  }

  function handleDeleteSuccess(eventId) {
    setEvents((previous) =>
      previous.filter((event) => event.id !== eventId)
    )

    setModal(null)
    setSuccess('Event deleted successfully!')
    loadEvents()
  }

  function closeModal() {
    setModal(null)
  }

  return (
    <div className="min-h-screen bg-slate-50">

      <Navbar />

      <main className="max-w-7xl mx-auto px-5 py-8">

        <div className="flex flex-wrap items-center
          justify-between gap-4 mb-8">

          <div>

            <h1 className="text-3xl md:text-4xl
              font-bold text-slate-900">
              Admin Dashboard
            </h1>

            <p className="text-slate-500 mt-2">
              Manage events and ticket inventory.
            </p>

          </div>

          <button
            onClick={() => setModal({ type: 'create' })}
            className="flex items-center gap-2
              bg-violet-600 hover:bg-violet-700
              text-white px-5 py-3 rounded-xl
              font-semibold"
          >
            <Plus size={20} />
            Create Event
          </button>

        </div>

        <div className="grid grid-cols-1
          sm:grid-cols-3 gap-5 mb-8">

          {stats.map((stat) => {
            const Icon = stat.icon

            return (
              <div
                key={stat.label}
                className="bg-white border
                  border-slate-200 rounded-2xl
                  p-5 flex items-center gap-4"
              >

                <div className={`${stat.background}
                  ${stat.color} p-4 rounded-xl`}>

                  <Icon size={28} />

                </div>

                <div>

                  <p className="text-sm text-slate-500">
                    {stat.label}
                  </p>

                  <p className={`text-3xl font-bold
                    ${stat.color}`}>
                    {stat.value}
                  </p>

                </div>

              </div>
            )
          })}

        </div>

        {success && (
          <div role="status"
            className="flex items-center gap-3
              bg-green-50 border border-green-200
              text-green-700 rounded-xl p-4 mb-6">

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

        {error && (
          <div role="alert"
            className="bg-red-50 text-red-700
              border border-red-200 rounded-xl p-4 mb-6">
            {error}
          </div>
        )}

        <section className="bg-white border
          border-slate-200 rounded-2xl p-5">

          <div className="flex items-center
            justify-between mb-5">

            <h2 className="text-xl font-bold">
              Manage Events
            </h2>

            <button
              onClick={loadEvents}
              disabled={loading}
              className="flex items-center gap-2
                text-violet-700 border border-violet-200
                rounded-lg px-3 py-2"
            >
              <RefreshCw size={16} />
              Refresh
            </button>

          </div>

          {loading ? (

            <p className="text-center py-12 text-slate-500">
              Loading events...
            </p>

          ) : error ? null : events.length === 0 ? (

            <div className="text-center py-12">

              <CalendarDays size={50}
                className="mx-auto text-slate-300 mb-4" />

              <h3 className="font-bold text-lg">
                No events found
              </h3>

              <p className="text-slate-500 mt-2">
                Create your first event to get started.
              </p>

            </div>

          ) : (

            <div className="space-y-4">

              {events.map((event) => (

                <article
                  key={event.id}
                  aria-label={event.name}
                  className="border border-slate-200
                    rounded-xl p-5"
                >

                  <div className="flex flex-wrap
                    items-start justify-between gap-4">

                    <div className="flex items-start gap-4">

                      <div className="bg-violet-100
                        text-violet-700 p-3 rounded-xl">

                        <CalendarDays size={28} />

                      </div>

                      <div>

                        <p className="text-xs text-slate-400">
                          {event.event_code}
                        </p>

                        <h3 className="text-lg font-bold">
                          {event.name}
                        </h3>

                        <p className="flex items-center
                          gap-1 text-sm text-slate-500 mt-1">

                          <MapPin size={15} />
                          {event.venue}

                        </p>

                        <p className="text-sm
                          text-slate-500 mt-1">

                          {event.category} ·{' '}

                          {new Date(
                            event.date_time
                          ).toLocaleString('en-IN')}

                        </p>

                      </div>

                    </div>

                    <div>

                      <p className="text-xl font-bold
                        text-violet-700">

                        {Number(event.ticket_price)
                          .toLocaleString('en-IN', {
                            style: 'currency',
                            currency: 'INR',
                          })}

                      </p>

                      <p className={`text-sm font-medium ${
                        event.seats_available > 0
                          ? 'text-green-600'
                          : 'text-red-600'
                      }`}>
                        {event.seats_available} seats available
                      </p>

                    </div>

                  </div>

                  <div className="flex flex-wrap gap-3
                    border-t border-slate-100 mt-5 pt-4">

                    <button
                      onClick={() => setModal({
                        type: 'edit',
                        event,
                      })}
                      className="flex items-center gap-2
                        border border-blue-200 text-blue-700
                        hover:bg-blue-50 rounded-lg px-4 py-2"
                    >
                      <Pencil size={16} />
                      Edit Event
                    </button>

                    <button
                      onClick={() => setModal({
                        type: 'seats',
                        event,
                      })}
                      className="flex items-center gap-2
                        border border-green-200 text-green-700
                        hover:bg-green-50 rounded-lg px-4 py-2"
                    >
                      <Plus size={16} />
                      Add Seats
                    </button>

                    <button
                      onClick={() => setModal({
                        type: 'delete',
                        event,
                      })}
                      className="flex items-center gap-2
                        border border-red-200 text-red-700
                        hover:bg-red-50 rounded-lg px-4 py-2"
                    >
                      <Trash2 size={16} />
                      Delete Event
                    </button>

                  </div>

                </article>

              ))}

            </div>

          )}

        </section>

      </main>

      {(modal?.type === 'create' ||
        modal?.type === 'edit') && (

        <EventForm
          event={modal.event}
          onClose={closeModal}
          onSuccess={handleSuccess}
        />

      )}

      {modal?.type === 'seats' && (

        <AddSeatsModal
          event={modal.event}
          onClose={closeModal}
          onSuccess={handleSuccess}
        />

      )}

      {modal?.type === 'delete' && (

        <DeleteEventModal
          event={modal.event}
          onClose={closeModal}
          onSuccess={handleDeleteSuccess}
        />

      )}

    </div>
  )
}
