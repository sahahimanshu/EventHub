
import { useState } from 'react'
import { X, Ticket } from 'lucide-react'
import { bookEvent } from '../services/eventService'
import { getErrorMessage } from '../services/authService'

export default function BookingModal({
  event,
  onClose,
  onSuccess,
}) {
  const [tickets, setTickets] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const total = Number(event.ticket_price) * Number(tickets)

  async function handleBooking(e) {
    e.preventDefault()
    setError('')

    const quantity = Number(tickets)

    if (
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > event.seats_available
    ) {
      setError('Please enter a valid ticket quantity.')
      return
    }

    setLoading(true)

    try {
      const booking = await bookEvent(event.id, quantity)
      onSuccess(booking)
    } catch (error) {
      setError(getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50
      flex items-center justify-center p-4">

      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-title"
        className="bg-white rounded-2xl
          w-full max-w-md p-6 shadow-xl"
      >

        <div className="flex items-center
          justify-between mb-5">

          <h2 id="booking-title"
            className="text-2xl font-bold">
            Book Tickets
          </h2>

          <button
            aria-label="Close booking"
            disabled={loading}
            onClick={onClose}
          >
            <X size={24} />
          </button>

        </div>

        <div className="bg-violet-50 rounded-xl p-4 mb-5">

          <div className="flex items-center gap-2
            text-violet-700 font-bold">

            <Ticket size={22} />
            {event.name}

          </div>

          <p className="text-sm text-slate-600 mt-2">
            {event.venue}
          </p>

          <p className="text-sm text-green-600 mt-2">
            {event.seats_available} seats available
          </p>

        </div>

        {error && (
          <div role="alert"
            className="bg-red-50 text-red-700
              rounded-lg p-3 mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleBooking}>

          <label htmlFor="tickets"
            className="block font-medium mb-2">
            Number of Tickets
          </label>

          <input
            id="tickets"
            type="number"
            min="1"
            max={event.seats_available}
            step="1"
            value={tickets}
            onChange={(e) => setTickets(e.target.value)}
            required
            disabled={loading}
            className="w-full border border-slate-300
              rounded-lg px-4 py-3"
          />

          <div className="my-5 border-t border-slate-200 pt-4">

            <div className="flex justify-between">
              <span className="text-slate-500">
                Price per ticket
              </span>

              <span>
                ₹{Number(event.ticket_price).toFixed(2)}
              </span>
            </div>

            <div className="flex justify-between mt-4
              text-xl font-bold">

              <span>Total Amount</span>

              <span className="text-violet-700">
                ₹{total.toFixed(2)}
              </span>

            </div>

          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-violet-600
              hover:bg-violet-700 text-white
              rounded-xl py-3 font-semibold
              disabled:opacity-50"
          >
            {loading ? 'Booking...' : 'Confirm Booking'}
          </button>

        </form>

      </section>

    </div>
  )
}
