
import {
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'

import { AuthProvider, useAuth } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'

import Login from './pages/Login'
import Register from './pages/Register'

function DashboardPlaceholder({ admin = false }) {
  const { user, logout } = useAuth()

  return (
    <div className="min-h-screen bg-slate-50">

      <nav className="bg-white border-b
        px-6 py-4 flex items-center justify-between">

        <h1 className="text-2xl font-bold text-violet-700">
          EventHub
        </h1>

        <button
          onClick={logout}
          className="bg-violet-600 text-white
            px-5 py-2 rounded-lg"
        >
          Logout
        </button>

      </nav>

      <main className="max-w-6xl mx-auto p-8">

        <h2 className="text-3xl font-bold">
          {admin ? 'Admin Dashboard' : 'Upcoming Events'}
        </h2>

        <p className="mt-3 text-slate-600">
          Welcome, {user?.name}!
        </p>

        <div className="mt-8 bg-white border
          border-slate-200 rounded-xl p-8">

          <p className="text-slate-500">
            Authentication successful.
            Dashboard features are coming next.
          </p>

        </div>

      </main>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>

      <Routes>

        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route
          path="/events"
          element={
            <ProtectedRoute>
              <DashboardPlaceholder />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly>
              <DashboardPlaceholder admin />
            </ProtectedRoute>
          }
        />

        <Route
          path="*"
          element={<Navigate to="/login" replace />}
        />

      </Routes>

    </AuthProvider>
  )
}
