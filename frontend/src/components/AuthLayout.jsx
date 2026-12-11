
import {
  Ticket,
  CalendarDays,
  ShieldCheck,
  Users,
} from 'lucide-react'

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen flex bg-white">

      <aside className="hidden lg:flex lg:w-[45%]
        flex-col justify-between p-12 text-white
        bg-gradient-to-br from-indigo-950
        via-violet-800 to-purple-600">

        <div className="flex items-center gap-3">
          <div className="bg-white/20 p-3 rounded-xl">
            <Ticket size={30} />
          </div>

          <span className="text-3xl font-bold">
            EventHub
          </span>
        </div>

        <div>
          <p className="uppercase tracking-widest
            text-violet-200 text-sm mb-5">
            Your next experience starts here
          </p>

          <h1 className="text-5xl xl:text-6xl
            font-bold leading-tight">
            Discover.
            <br />
            Book.
            <br />
            Experience.
          </h1>

          <p className="text-violet-200 mt-6
            text-lg max-w-md">
            Discover exciting events, reserve your
            tickets and create unforgettable memories.
          </p>

          <div className="space-y-5 mt-10">

            <div className="flex items-center gap-3">
              <CalendarDays size={22} />
              <span>Discover upcoming events</span>
            </div>

            <div className="flex items-center gap-3">
              <ShieldCheck size={22} />
              <span>Secure ticket booking</span>
            </div>

            <div className="flex items-center gap-3">
              <Users size={22} />
              <span>Connect through experiences</span>
            </div>

          </div>
        </div>

        <p className="text-sm text-violet-200">
          © {new Date().getFullYear()} EventHub.
          All rights reserved.
        </p>
      </aside>

      <main className="flex-1 flex items-center
        justify-center px-6 py-10">

        <div className="w-full max-w-md">

          <div className="flex lg:hidden items-center
            gap-2 text-violet-700 mb-10">

            <Ticket size={30} />

            <span className="text-2xl font-bold">
              EventHub
            </span>
          </div>

          {children}

        </div>
      </main>
    </div>
  )
}
