import { createContext, useState, useEffect } from 'react'
import { sessionKey } from '../services/api'
import { authenticate, currentUser } from '../services/auth.service'
export const AuthContext = createContext(null)
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(
    () => !!sessionStorage.getItem(sessionKey),
  )
  const [notice, setNotice] = useState('')
  function logout() {
    sessionStorage.removeItem(sessionKey)
    setUser(null)
    setNotice('')
  }
  useEffect(() => {
    let active = true
    const expire = () => {
      logout()
      setNotice('Your session expired. Please sign in again.')
    }
    window.addEventListener('session-expired', expire)
    if (sessionStorage.getItem(sessionKey))
      currentUser()
        .then((data) => {
          if (active) setUser(data.user)
        })
        .catch((error) => {
          if (active && error.response?.status !== 401) {
            logout()
            setNotice('Could not verify your session. Please sign in again.')
          }
        })
        .finally(() => {
          if (active) setChecking(false)
        })
    return () => {
      active = false
      window.removeEventListener('session-expired', expire)
    }
  }, [])
  async function signIn(register, credentials) {
    const result = await authenticate(register, credentials)
    sessionStorage.setItem(sessionKey, result.token)
    setNotice('')
    setUser(result.user)
  }
  return (
    <AuthContext.Provider value={{ user, checking, signIn, logout, notice }}>
      {children}
    </AuthContext.Provider>
  )
}
