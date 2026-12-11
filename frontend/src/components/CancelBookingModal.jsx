
import { useState } from 'react'
import { AlertTriangle, X } from 'lucide-react'

import { cancelBooking } from '../services/bookingService'
import { getErrorMessage } from '../services/authService'

export default function CancelBookingModal({
  booking,
  onClose,
  onSuccess,
}) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleCancel() {
    setLoading(true)
    setError('')

    try {
      const updatedBooking = await cancelBooking(
        booking.id
      )

      onSuccess(updatedBooking)

    } catch (error) {
      setError(getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50
      bg-black/50 flex items-center
      justify-center p-4">

      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="cancel-title"
        className="bg-white rounded-2xl
          max-w-md w-full p-6 shadow-xl"
      >

        <div className="flex items-center
          justify-between mb-5">

          <div className="bg-red-100
            text-red-600 p-3 rounded-full">

            <AlertTriangle size={28} />

          </div>

          <button
            aria-label="Close cancellation"
            onClick={onClose}
            disabled={loading}
          >
            <X size={24} />
          </button>

        </div>

        <h2 id="cancel-title"
          className="text-2xl font-bold mb-3">
          Cancel Booking?
        </h2>

        <p className="text-slate-600 mb-5">
          Are you sure you want to cancel your booking
          for {booking.event.name}?
          Your reserved seats will be released.
          This action cannot be undone.
        </p>

        <div className="bg-slate-50
          rounded-xl p-4 mb-5">

          <p className="font-semibold">
            {booking.event.name}
          </p>

          <p className="text-sm text-slate-500 mt-2">
            Tickets: {booking.tickets}
          </p>

          <p className="text-sm text-slate-500 mt-1">
            Booking ID: #{booking.id}
          </p>

        </div>

        {error && (
          <div role="alert"
            className="bg-red-50 text-red-700
              rounded-lg p-3 mb-4">
            {error}
          </div>
        )}

        <div className="flex flex-wrap gap-3">

          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 border border-slate-300
              rounded-xl px-4 py-3 font-medium"
          >
            Keep Booking
          </button>

          <button
            onClick={handleCancel}
            disabled={loading}
            className="flex-1 bg-red-600
              hover:bg-red-700 text-white
              rounded-xl px-4 py-3 font-semibold
              disabled:opacity-50"
          >
            {loading
              ? 'Cancelling...'
              : 'Confirm Cancellation'}
          </button>

        </div>

      </section>

    </div>
  )
}
