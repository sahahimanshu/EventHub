
import { Link, NavLink } from 'react-router-dom'
import { Ticket, LogOut } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth()

  const linkClass = ({ isActive }) =>
    `font-medium text-sm transition ${
      isActive
        ? 'text-violet-700'
        : 'text-slate-600 hover:text-violet-700'
    }`

  return (
    <nav className="bg-white border-b border-slate-200
      sticky top-0 z-30">

      <div className="max-w-7xl mx-auto px-5 py-4
        flex flex-wrap items-center justify-between gap-4">

        <Link to="/events"
          className="flex items-center gap-2
            text-violet-700 font-bold text-2xl">

          <Ticket size={30} />
          EventHub

        </Link>

        <div className="flex flex-wrap items-center gap-5">

          <NavLink to="/events" className={linkClass}>
            Events
          </NavLink>

          <NavLink to="/bookings" className={linkClass}>
            My Bookings
          </NavLink>

          {isAdmin && (
            <NavLink to="/admin" className={linkClass}>
              Admin Dashboard
            </NavLink>
          )}

        </div>

        <div className="flex items-center gap-4">

          <span className="hidden md:block
            text-sm text-slate-600">
            {user?.name}
          </span>

          <button
            onClick={logout}
            className="flex items-center gap-2
              bg-violet-600 hover:bg-violet-700
              text-white px-4 py-2 rounded-lg"
          >
            <LogOut size={17} />
            Logout
          </button>

        </div>

      </div>

    </nav>
  )
}
