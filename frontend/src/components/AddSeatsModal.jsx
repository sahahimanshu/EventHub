
import { useState } from 'react'
import { X, Users } from 'lucide-react'
import { addSeats } from '../services/eventService'
import { getErrorMessage } from '../services/authService'

export default function AddSeatsModal({
  event,
  onClose,
  onSuccess,
}) {
  const [seats, setSeats] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    const quantity = Number(seats)

    if (!Number.isInteger(quantity) || quantity <= 0) {
      setError('Enter a positive whole number.')
      return
    }

    setLoading(true)

    try {
      const updatedEvent = await addSeats(
        event.id,
        quantity
      )

      onSuccess(
        updatedEvent,
        'Seats added successfully!'
      )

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
        aria-labelledby="seats-title"
        className="bg-white rounded-2xl
          w-full max-w-md p-6 shadow-xl"
      >

        <div className="flex items-center
          justify-between mb-5">

          <h2 id="seats-title"
            className="text-2xl font-bold">
            Add Seats
          </h2>

          <button
            aria-label="Close add seats"
            onClick={onClose}
            disabled={loading}
          >
            <X size={24} />
          </button>

        </div>

        <div className="bg-violet-50 rounded-xl p-4 mb-5">

          <div className="flex items-center gap-2
            text-violet-700 font-bold">

            <Users size={22} />
            {event.name}

          </div>

          <p className="text-slate-600 mt-2">
            Current available seats: {event.seats_available}
          </p>

        </div>

        {error && (
          <div role="alert"
            className="bg-red-50 text-red-700
              p-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <label htmlFor="additional-seats"
            className="block font-medium mb-2">
            Additional Seats
          </label>

          <input
            id="additional-seats"
            type="number"
            min="1"
            step="1"
            value={seats}
            onChange={(e) => setSeats(e.target.value)}
            required
            disabled={loading}
            className="w-full border border-slate-300
              rounded-lg px-4 py-3"
          />

          <p className="text-sm text-slate-500 my-5">
            New available seats:{' '}
            {event.seats_available + Number(seats)}
          </p>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-violet-600
              hover:bg-violet-700 text-white
              rounded-xl py-3 font-semibold
              disabled:opacity-50"
          >
            {loading ? 'Adding...' : 'Confirm Add Seats'}
          </button>

        </form>

      </section>

    </div>
  )
}
