
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import AuthLayout from '../components/AuthLayout'
import { useAuth } from '../context/AuthContext'
import { getErrorMessage } from '../services/authService'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })

  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (form.password.length < 8) {
      setError('Password must contain at least 8 characters')
      return
    }

    setSubmitting(true)

    try {
      await register({
        name: form.name,
        email: form.email,
        password: form.password,
      })

      navigate('/login', { replace: true })

    } catch (error) {
      setError(getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass = `w-full border border-slate-300
    rounded-xl px-4 py-3 outline-none
    focus:ring-2 focus:ring-violet-500`

  return (
    <AuthLayout>

      <h2 className="text-3xl font-bold text-slate-900">
        Create account
      </h2>

      <p className="text-slate-500 mt-2 mb-7">
        Join EventHub and discover your next experience.
      </p>

      {error && (
        <div role="alert" className="bg-red-50
          border border-red-200 text-red-700
          rounded-lg p-3 mb-5 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">

        <div>
          <label htmlFor="name"
            className="block text-sm font-semibold mb-2">
            Full Name
          </label>

          <input
            id="name"
            name="name"
            type="text"
            value={form.name}
            onChange={handleChange}
            placeholder="Enter your full name"
            autoComplete="name"
            minLength={2}
            maxLength={100}
            required
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="email"
            className="block text-sm font-semibold mb-2">
            Email
          </label>

          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Enter your email"
            autoComplete="email"
            required
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="password"
            className="block text-sm font-semibold mb-2">
            Password
          </label>

          <input
            id="password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Minimum 8 characters"
            autoComplete="new-password"
            minLength={8}
            maxLength={128}
            required
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="confirmPassword"
            className="block text-sm font-semibold mb-2">
            Confirm Password
          </label>

          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            value={form.confirmPassword}
            onChange={handleChange}
            placeholder="Re-enter your password"
            autoComplete="new-password"
            required
            className={inputClass}
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-violet-600
            hover:bg-violet-700 text-white
            font-semibold py-3.5 rounded-xl
            transition disabled:opacity-50"
        >
          {submitting ? 'Creating account...' : 'Register'}
        </button>

      </form>

      <p className="text-center text-slate-500
        text-sm mt-6">

        Already have an account?{' '}

        <Link to="/login"
          className="text-violet-600 font-semibold
            hover:underline">
          Login
        </Link>

      </p>

    </AuthLayout>
  )
}
