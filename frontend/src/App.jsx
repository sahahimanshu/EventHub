
import {
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'

import { AuthProvider } from './context/AuthContext'

import ProtectedRoute from './components/ProtectedRoute'
import Navbar from './components/Navbar'

import Login from './pages/Login'
import Register from './pages/Register'
import Events from './pages/Events'
import MyBookings from './pages/MyBookings'

function Placeholder({ title }) {
  return (
    <div className="min-h-screen bg-slate-50">

      <Navbar />

      <main className="max-w-7xl mx-auto p-8">

        <h1 className="text-3xl font-bold">
          {title}
        </h1>

        <div className="bg-white border
          border-slate-200 rounded-xl p-8 mt-6">

          <p className="text-slate-500">
            This feature will be implemented in the next phase.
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
              <Events />
            </ProtectedRoute>
          }
        />

        <Route
          path="/bookings"
          element={
            <ProtectedRoute>
              <MyBookings />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly>
              <Placeholder title="Admin Dashboard" />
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
