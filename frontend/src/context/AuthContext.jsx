
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react'

import {
  loginUser,
  registerUser,
  getCurrentUser,
} from '../services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)

  const [token, setToken] = useState(
    () => localStorage.getItem('eventhub_token')
  )

  const [loading, setLoading] = useState(
    () => Boolean(localStorage.getItem('eventhub_token'))
  )

  useEffect(() => {
    let active = true

    async function loadUser() {
      if (!token) {
        setLoading(false)
        return
      }

      try {
        const currentUser = await getCurrentUser()

        if (active) {
          setUser(currentUser)
        }
      } catch {
        if (active) {
          localStorage.removeItem('eventhub_token')
          setToken(null)
          setUser(null)
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadUser()

    return () => {
      active = false
    }
  }, [token])

  async function login(credentials) {
    const data = await loginUser(credentials)

    localStorage.setItem(
      'eventhub_token',
      data.access_token
    )

    try {
      const currentUser = await getCurrentUser()

      setUser(currentUser)
      setToken(data.access_token)

      return currentUser
    } catch (error) {
      localStorage.removeItem('eventhub_token')
      setToken(null)
      setUser(null)
      throw error
    }
  }

  async function register(data) {
    return registerUser(data)
  }

  function logout() {
    localStorage.removeItem('eventhub_token')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        isAuthenticated: Boolean(token && user),
        isAdmin: user?.role === 'admin',
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error(
      'useAuth must be used inside AuthProvider'
    )
  }

  return context
}
