
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff } from 'lucide-react'

import AuthLayout from '../components/AuthLayout'
import { useAuth } from '../context/AuthContext'
import { getErrorMessage } from '../services/authService'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const user = await login({
        email,
        password,
      })

      navigate(
        user.role === 'admin' ? '/admin' : '/events',
        { replace: true }
      )
    } catch (error) {
      setError(getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout>

      <h2 className="text-3xl font-bold text-slate-900">
        Welcome back
      </h2>

      <p className="text-slate-500 mt-2 mb-8">
        Login to your EventHub account
      </p>

      {error && (
        <div role="alert" className="bg-red-50
          border border-red-200 text-red-700
          rounded-lg p-3 mb-5 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">

        <div>
          <label htmlFor="email"
            className="block text-sm font-semibold mb-2">
            Email
          </label>

          <div className="relative">

            <Mail size={19} className="absolute
              left-3 top-3.5 text-slate-400" />

            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              autoComplete="email"
              required
              className="w-full border border-slate-300
                rounded-xl py-3 pl-11 pr-4 outline-none
                focus:ring-2 focus:ring-violet-500"
            />

          </div>
        </div>

        <div>
          <label htmlFor="password"
            className="block text-sm font-semibold mb-2">
            Password
          </label>

          <div className="relative">

            <Lock size={19} className="absolute
              left-3 top-3.5 text-slate-400" />

            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
              className="w-full border border-slate-300
                rounded-xl py-3 pl-11 pr-12 outline-none
                focus:ring-2 focus:ring-violet-500"
            />

            <button
              type="button"
              aria-label={
                showPassword ? 'Hide password' : 'Show password'
              }
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-3.5
                text-slate-400"
            >
              {showPassword
                ? <EyeOff size={20} />
                : <Eye size={20} />}
            </button>

          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-violet-600
            hover:bg-violet-700 text-white
            font-semibold py-3.5 rounded-xl
            transition disabled:opacity-50"
        >
          {submitting ? 'Logging in...' : 'Login'}
        </button>

      </form>

      <p className="text-center text-slate-500
        text-sm mt-7">

        Don't have an account?{' '}

        <Link to="/register"
          className="text-violet-600 font-semibold
            hover:underline">
          Register
        </Link>

      </p>

    </AuthLayout>
  )
}
