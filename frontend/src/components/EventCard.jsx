
import {
  CalendarDays,
  MapPin,
  Users,
  Music,
  Laptop,
  Trophy,
  Palette,
  Ticket,
} from 'lucide-react'

export default function EventCard({ event, onBook }) {
  const category = event.category.toLowerCase()

  const soldOut = event.seats_available <= 0

  const isPast =
    new Date(event.date_time).getTime() <= Date.now()

  const categoryStyles = {
    music: {
      icon: Music,
      color: 'from-violet-600 to-purple-400',
    },
    technology: {
      icon: Laptop,
      color: 'from-blue-600 to-cyan-400',
    },
    sports: {
      icon: Trophy,
      color: 'from-green-600 to-emerald-400',
    },
    art: {
      icon: Palette,
      color: 'from-pink-600 to-rose-400',
    },
  }

  const style = categoryStyles[category] || {
    icon: Ticket,
    color: 'from-indigo-600 to-violet-400',
  }

  const EventIcon = style.icon

  return (
    <article className="bg-white rounded-2xl
      border border-slate-200 overflow-hidden
      hover:shadow-lg transition-shadow flex flex-col">

      <div className={`h-40 bg-gradient-to-br
        ${style.color} flex items-center justify-center
        relative`}>

        <EventIcon size={70}
          className="text-white opacity-80" />

        <span className="absolute top-4 left-4
          bg-white/90 text-slate-800 text-xs
          font-semibold px-3 py-1 rounded-full">

          {event.category}

        </span>

      </div>

      <div className="p-5 flex flex-col flex-1">

        <p className="text-xs text-slate-400 mb-2">
          {event.event_code}
        </p>

        <h3 className="text-xl font-bold text-slate-900 mb-4">
          {event.name}
        </h3>

        <div className="space-y-3 text-sm text-slate-600">

          <div className="flex items-center gap-2">
            <MapPin size={17} className="text-violet-500" />
            {event.venue}
          </div>

          <div className="flex items-center gap-2">
            <CalendarDays size={17}
              className="text-violet-500" />

            {new Date(event.date_time).toLocaleString(
              'en-IN',
              {
                dateStyle: 'medium',
                timeStyle: 'short',
              }
            )}

          </div>

          <div className={`flex items-center gap-2
            ${soldOut ? 'text-red-600' : 'text-green-600'}`}>

            <Users size={17} />

            {event.seats_available} seats available

          </div>

        </div>

        <div className="mt-auto pt-5">

          <div className="border-t border-slate-100 pt-4 mb-4">

            <p className="text-xs text-slate-500">
              Price per ticket
            </p>

            <p className="text-2xl font-bold text-violet-700">

              {Number(event.ticket_price).toLocaleString(
                'en-IN',
                {
                  style: 'currency',
                  currency: 'INR',
                }
              )}

            </p>

          </div>

          <button
            disabled={soldOut || isPast}
            onClick={() => onBook(event)}
            className="w-full bg-violet-600
              hover:bg-violet-700 text-white
              font-semibold py-3 rounded-xl
              disabled:bg-slate-200
              disabled:text-slate-500 transition"
          >
            {isPast
              ? 'Event Ended'
              : soldOut
                ? 'Sold Out'
                : 'Book Tickets'}
          </button>

        </div>

      </div>

    </article>
  )
}
