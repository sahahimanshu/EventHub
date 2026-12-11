
import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'

function renderApp(path = '/login') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>
  )
}

describe('Login Page', () => {

  it('displays the login form', () => {
    renderApp()

    expect(
      screen.getByRole('heading', { name: /welcome back/i })
    ).toBeInTheDocument()

    expect(
      screen.getByLabelText(/^email$/i)
    ).toBeInTheDocument()

    expect(
      screen.getByLabelText(/^password$/i)
    ).toBeInTheDocument()

    expect(
      screen.getByRole('button', { name: /^login$/i })
    ).toBeInTheDocument()
  })

  it('allows users to enter login credentials', () => {
    renderApp()

    const email = screen.getByLabelText(/^email$/i)
    const password = screen.getByLabelText(/^password$/i)

    fireEvent.change(email, {
      target: { value: 'user@example.com' }
    })

    fireEvent.change(password, {
      target: { value: 'Password123!' }
    })

    expect(email).toHaveValue('user@example.com')
    expect(password).toHaveValue('Password123!')
  })

  it('provides a registration link', () => {
    renderApp()

    expect(
      screen.getByRole('link', { name: /register/i })
    ).toHaveAttribute('href', '/register')
  })

})

describe('Registration Page', () => {

  it('displays the registration form', () => {
    renderApp('/register')

    expect(
      screen.getByRole('heading', { name: /create account/i })
    ).toBeInTheDocument()

    expect(
      screen.getByLabelText(/^full name$/i)
    ).toBeInTheDocument()

    expect(
      screen.getByLabelText(/^email$/i)
    ).toBeInTheDocument()

    expect(
      screen.getByLabelText(/^password$/i)
    ).toBeInTheDocument()

    expect(
      screen.getByLabelText(/^confirm password$/i)
    ).toBeInTheDocument()

    expect(
      screen.getByRole('button', { name: /^register$/i })
    ).toBeInTheDocument()
  })

  it('provides a login link', () => {
    renderApp('/register')

    expect(
      screen.getByRole('link', { name: /^login$/i })
    ).toHaveAttribute('href', '/login')
  })

  it('rejects mismatched passwords', async () => {
    renderApp('/register')

    fireEvent.change(
      screen.getByLabelText(/^full name$/i),
      { target: { value: 'Test User' } }
    )

    fireEvent.change(
      screen.getByLabelText(/^email$/i),
      { target: { value: 'user@example.com' } }
    )

    fireEvent.change(
      screen.getByLabelText(/^password$/i),
      { target: { value: 'Password123!' } }
    )

    fireEvent.change(
      screen.getByLabelText(/^confirm password$/i),
      { target: { value: 'Different123!' } }
    )

    fireEvent.click(
      screen.getByRole('button', { name: /^register$/i })
    )

    expect(
      await screen.findByText(/passwords do not match/i)
    ).toBeInTheDocument()
  })

})
