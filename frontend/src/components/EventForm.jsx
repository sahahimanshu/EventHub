
import { useState } from 'react'
import { X } from 'lucide-react'
import {
  createEvent,
  updateEvent,
} from '../services/eventService'
import { getErrorMessage } from '../services/authService'

function localDateTime(value) {
  const date = new Date(value)

  return new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  ).toISOString().slice(0, 16)
}

export default function EventForm({
  event,
  onClose,
  onSuccess,
}) {
  const isEditing = Boolean(event)

  const [form, setForm] = useState({
    event_code: event?.event_code || '',
    name: event?.name || '',
    venue: event?.venue || '',
    category: event?.category || '',
    date_time: event ? localDateTime(event.date_time) : '',
    ticket_price: event?.ticket_price ?? '',
    seats_available: event?.seats_available ?? '',
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function handleChange(e) {
    const { name, value } = e.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const data = {
        ...form,
        event_code: form.event_code.trim().toUpperCase(),
        name: form.name.trim(),
        venue: form.venue.trim(),
        category: form.category.trim(),
        date_time: new Date(form.date_time).toISOString(),
        ticket_price: Number(form.ticket_price),
        seats_available: Number(form.seats_available),
      }

      const result = isEditing
        ? await updateEvent(event.id, data)
        : await createEvent(data)

      onSuccess(
        result,
        isEditing
          ? 'Event updated successfully!'
          : 'Event created successfully!'
      )

    } catch (error) {
      setError(getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  const fields = [
    { name: 'event_code', label: 'Event Code', type: 'text' },
    { name: 'name', label: 'Event Name', type: 'text' },
    { name: 'venue', label: 'Venue', type: 'text' },
    { name: 'category', label: 'Category', type: 'text' },
    { name: 'date_time', label: 'Date and Time', type: 'datetime-local' },
    { name: 'ticket_price', label: 'Ticket Price', type: 'number', step: '0.01' },
    { name: 'seats_available', label: 'Available Seats', type: 'number', step: '1' },
  ]

  return (
    <div className="fixed inset-0 z-50 bg-black/50
      flex items-center justify-center p-4">

      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-form-title"
        className="bg-white rounded-2xl w-full max-w-2xl
          max-h-[90vh] overflow-y-auto p-6 shadow-xl"
      >

        <div className="flex items-center
          justify-between mb-6">

          <h2 id="event-form-title"
            className="text-2xl font-bold">

            {isEditing ? 'Edit Event' : 'Create Event'}

          </h2>

          <button
            aria-label="Close event form"
            onClick={onClose}
            disabled={loading}
          >
            <X size={24} />
          </button>

        </div>

        {error && (
          <div role="alert"
            className="bg-red-50 text-red-700
              rounded-lg p-3 mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <div className="grid grid-cols-1
            sm:grid-cols-2 gap-5">

            {fields.map((field) => (
              <div key={field.name}>

                <label
                  htmlFor={field.name}
                  className="block text-sm
                    font-medium mb-2"
                >
                  {field.label}
                </label>

                <input
                  id={field.name}
                  name={field.name}
                  type={field.type}
                  value={form[field.name]}
                  onChange={handleChange}
                  step={field.step}
                  min={field.type === 'number' ? 0 : undefined}
                  required
                  disabled={loading}
                  readOnly={
                    isEditing &&
                    field.name === 'seats_available'
                  }
                  className="w-full border border-slate-300
                    rounded-lg px-4 py-3 outline-none
                    focus:ring-2 focus:ring-violet-500
                    read-only:bg-slate-100"
                />

              </div>
            ))}

          </div>

          {isEditing && (
            <p className="text-sm text-slate-500 mt-4">
              Use the Add Seats option to increase
              ticket availability.
            </p>
          )}

          <div className="flex justify-end gap-3 mt-6">

            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="border border-slate-300
                px-5 py-3 rounded-lg"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="bg-violet-600 hover:bg-violet-700
                text-white px-6 py-3 rounded-lg
                font-semibold disabled:opacity-50"
            >
              {loading
                ? 'Saving...'
                : isEditing
                  ? 'Save Changes'
                  : 'Create Event'}
            </button>

          </div>

        </form>

      </section>

    </div>
  )
}
