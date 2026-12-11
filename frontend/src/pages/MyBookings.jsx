
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import {
  Ticket,
  CheckCircle,
  XCircle,
} from 'lucide-react'

import Navbar from '../components/Navbar'
import BookingCard from '../components/BookingCard'
import CancelBookingModal from '../components/CancelBookingModal'

import { getMyBookings } from '../services/bookingService'
import { getErrorMessage } from '../services/authService'

export default function MyBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [selectedBooking, setSelectedBooking] = useState(null)

  useEffect(() => {
    let active = true

    async function loadBookings() {
      try {
        const data = await getMyBookings()

        if (active) {
          setBookings(data)
        }

      } catch (error) {
        if (active) {
          setError(getErrorMessage(error))
        }

      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadBookings()

    return () => {
      active = false
    }
  }, [])

  const confirmedCount = bookings.filter(
    (booking) => booking.status === 'confirmed'
  ).length

  const cancelledCount = bookings.filter(
    (booking) => booking.status === 'cancelled'
  ).length

  function handleCancelSuccess(updatedBooking) {
    setBookings((previous) =>
      previous.map((booking) =>
        booking.id === updatedBooking.id
          ? updatedBooking
          : booking
      )
    )

    setSelectedBooking(null)
    setSuccess('Booking cancelled successfully!')
  }

  const stats = [
    {
      label: 'Total Bookings',
      value: bookings.length,
      icon: Ticket,
      color: 'text-violet-700',
      background: 'bg-violet-100',
    },
    {
      label: 'Confirmed Bookings',
      value: confirmedCount,
      icon: CheckCircle,
      color: 'text-green-700',
      background: 'bg-green-100',
    },
    {
      label: 'Cancelled Bookings',
      value: cancelledCount,
      icon: XCircle,
      color: 'text-red-700',
      background: 'bg-red-100',
    },
  ]

  return (
    <div className="min-h-screen bg-slate-50">

      <Navbar />

      <main className="max-w-7xl mx-auto px-5 py-8">

        <div className="mb-8">

          <h1 className="text-3xl md:text-4xl
            font-bold text-slate-900">
            My Bookings
          </h1>

          <p className="text-slate-500 mt-2">
            Manage your event tickets and reservations.
          </p>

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
            className="bg-red-50 border border-red-200
              text-red-700 rounded-xl p-4 mb-6">
            {error}
          </div>
        )}

        {loading ? (

          <div className="text-center py-16 text-slate-500">
            Loading your bookings...
          </div>

        ) : error ? null : bookings.length === 0 ? (

          <div className="bg-white border
            border-slate-200 rounded-2xl
            text-center py-16 px-5">

            <Ticket size={60}
              className="mx-auto text-slate-300 mb-5" />

            <h2 className="text-xl font-bold">
              No bookings yet
            </h2>

            <p className="text-slate-500 mt-2 mb-6">
              Discover upcoming events and book your
              first ticket.
            </p>

            <Link
              to="/events"
              className="inline-block bg-violet-600
                hover:bg-violet-700 text-white
                px-6 py-3 rounded-xl font-semibold"
            >
              Explore Events
            </Link>

          </div>

        ) : (

          <div className="grid grid-cols-1
            lg:grid-cols-2 gap-6">

            {bookings.map((booking) => (
              <BookingCard
                key={booking.id}
                booking={booking}
                onCancel={setSelectedBooking}
              />
            ))}

          </div>

        )}

      </main>

      {selectedBooking && (
        <CancelBookingModal
          booking={selectedBooking}
          onClose={() => setSelectedBooking(null)}
          onSuccess={handleCancelSuccess}
        />
      )}

    </div>
  )
}
