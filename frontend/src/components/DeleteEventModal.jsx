
import { useState } from 'react'
import { AlertTriangle, X } from 'lucide-react'
import { deleteEvent } from '../services/eventService'
import { getErrorMessage } from '../services/authService'

export default function DeleteEventModal({
  event,
  onClose,
  onSuccess,
}) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleDelete() {
    setLoading(true)
    setError('')

    try {
      await deleteEvent(event.id)
      onSuccess(event.id)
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
        aria-labelledby="delete-title"
        className="bg-white rounded-2xl
          w-full max-w-md p-6 shadow-xl"
      >

        <div className="flex justify-between mb-5">

          <div className="bg-red-100 text-red-600
            p-3 rounded-full">
            <AlertTriangle size={28} />
          </div>

          <button
            aria-label="Close delete dialog"
            onClick={onClose}
            disabled={loading}
          >
            <X size={24} />
          </button>

        </div>

        <h2 id="delete-title"
          className="text-2xl font-bold mb-3">
          Delete Event?
        </h2>

        <p className="text-slate-600 mb-5">
          Are you sure you want to delete
          {' '}{event.name}?
          This action cannot be undone.
        </p>

        <p className="text-sm text-slate-500 mb-5">
          Events with booking history cannot be deleted.
        </p>

        {error && (
          <div role="alert"
            className="bg-red-50 text-red-700
              rounded-lg p-3 mb-4">
            {error}
          </div>
        )}

        <div className="flex gap-3">

          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 border border-slate-300
              rounded-lg py-3"
          >
            Cancel
          </button>

          <button
            onClick={handleDelete}
            disabled={loading}
            className="flex-1 bg-red-600 hover:bg-red-700
              text-white rounded-lg py-3 font-semibold
              disabled:opacity-50"
          >
            {loading ? 'Deleting...' : 'Confirm Delete'}
          </button>

        </div>

      </section>

    </div>
  )
}
