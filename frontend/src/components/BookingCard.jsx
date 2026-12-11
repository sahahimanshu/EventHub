
import {
  Ticket,
  MapPin,
  CalendarDays,
  Clock,
  XCircle,
} from 'lucide-react'

export default function BookingCard({
  booking,
  onCancel,
}) {
  const event = booking.event

  const isConfirmed = booking.status === 'confirmed'

  const isPast =
    new Date(event.date_time).getTime() <= Date.now()

  const canCancel = isConfirmed && !isPast

  return (
    <article
      aria-label={event.name}
      className="bg-white border border-slate-200
        rounded-2xl p-6 shadow-sm"
    >

      <div className="flex flex-wrap items-start
        justify-between gap-4">

        <div className="flex items-start gap-4">

          <div className="bg-violet-100
            text-violet-700 p-4 rounded-xl">
            <Ticket size={30} />
          </div>

          <div>

            <p className="text-xs text-slate-400 mb-1">
              Booking #{booking.id}
            </p>

            <h2 className="text-xl font-bold text-slate-900">
              {event.name}
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              {event.category} · {event.event_code}
            </p>

          </div>

        </div>

        <span className={`px-4 py-1.5 rounded-full
          text-sm font-semibold ${
            isConfirmed
              ? 'bg-green-100 text-green-700'
              : 'bg-red-100 text-red-700'
          }`}>

          {isConfirmed ? 'Confirmed' : 'Cancelled'}

        </span>

      </div>

      <div className="grid grid-cols-1
        sm:grid-cols-2 gap-4 mt-6
        text-sm text-slate-600">

        <div className="flex items-center gap-2">
          <MapPin size={18} className="text-violet-500" />
          {event.venue}
        </div>

        <div className="flex items-center gap-2">

          <CalendarDays size={18}
            className="text-violet-500" />

          {new Date(event.date_time).toLocaleString(
            'en-IN',
            {
              dateStyle: 'medium',
              timeStyle: 'short',
            }
          )}

        </div>

        <div className="flex items-center gap-2">

          <Ticket size={18}
            className="text-violet-500" />

          <span>
            {booking.tickets}{' '}
            {booking.tickets === 1 ? 'ticket' : 'tickets'}
          </span>

        </div>

        <div className="flex items-center gap-2">

          <Clock size={18}
            className="text-violet-500" />

          Booked on{' '}
          {new Date(booking.booked_at).toLocaleDateString(
            'en-IN'
          )}

        </div>

      </div>

      <div className="border-t border-slate-200
        mt-6 pt-5 flex flex-wrap items-center
        justify-between gap-4">

        <div>

          <p className="text-sm text-slate-500">
            Total Booking Amount
          </p>

          <p className="text-2xl font-bold text-violet-700">

            {Number(booking.total_price).toLocaleString(
              'en-IN',
              {
                style: 'currency',
                currency: 'INR',
              }
            )}

          </p>

        </div>

        {canCancel && (
          <button
            onClick={() => onCancel(booking)}
            className="flex items-center gap-2
              border border-red-300 text-red-600
              hover:bg-red-50 rounded-xl
              px-5 py-3 font-semibold"
          >
            <XCircle size={18} />
            Cancel Booking
          </button>
        )}

        {!isConfirmed && (
          <p className="text-sm text-slate-500">
            Booking has been cancelled.
          </p>
        )}

        {isConfirmed && isPast && (
          <p className="text-sm text-slate-500">
            Event has already started or ended.
          </p>
        )}

      </div>

    </article>
  )
}
