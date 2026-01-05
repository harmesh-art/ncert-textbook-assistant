import { createContext, useContext, useState, useEffect } from 'react'
import { getDatabaseStatus } from '../utils/database'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [hasDetails, setHasDetails] = useState(false)
  const [dbStatus] = useState(getDatabaseStatus())

  const checkUserDetails = () => {
    const userDetails = localStorage.getItem('userDetails')
    return userDetails !== null
  }

  useEffect(() => {
    // Check for existing user in localStorage
    const storedUser = localStorage.getItem('user')
    const storedAuth = localStorage.getItem('isAuthenticated')
    
    if (storedUser && storedAuth === 'true') {
      try {
        const userData = JSON.parse(storedUser)
        setUser(userData)
        setIsAuthenticated(true)
        setHasDetails(checkUserDetails())
      } catch (error) {
        console.error('Error parsing stored user:', error)
        localStorage.removeItem('user')
        localStorage.removeItem('isAuthenticated')
      }
    }
    
    setLoading(false)
  }, [])

  const login = async (email, password) => {
    // Check database status - if not connected, show error
    if (!dbStatus.connected) {
      return {
        success: false,
        error: dbStatus.message,
      }
    }

    // Mock authentication using localStorage
    const storedUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]')
    const foundUser = storedUsers.find(u => u.email === email && u.password === password)
    
    if (foundUser) {
      const userData = {
        id: foundUser.id,
        username: foundUser.username,
        email: foundUser.email,
      }
      setUser(userData)
      setIsAuthenticated(true)
      setHasDetails(checkUserDetails())
      localStorage.setItem('user', JSON.stringify(userData))
      localStorage.setItem('isAuthenticated', 'true')
      
      return {
        success: true,
        user: userData,
      }
    } else {
      return {
        success: false,
        error: 'Invalid email or password',
      }
    }
  }

  const register = async (userData) => {
    // Check database status - if not connected, show error
    if (!dbStatus.connected) {
      return {
        success: false,
        error: dbStatus.message,
      }
    }

    // Mock registration using localStorage
    const storedUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]')
    
    // Check if user already exists
    if (storedUsers.some(u => u.email === userData.email)) {
      return {
        success: false,
        error: 'User with this email already exists',
      }
    }

    const newUser = {
      id: Date.now().toString(),
      username: userData.username,
      email: userData.email,
      password: userData.password, // In production, this should be hashed
    }

    storedUsers.push(newUser)
    localStorage.setItem('registeredUsers', JSON.stringify(storedUsers))

    const userWithoutPassword = {
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
    }

    setUser(userWithoutPassword)
    setIsAuthenticated(true)
    setHasDetails(false) // New users don't have details yet
    localStorage.setItem('user', JSON.stringify(userWithoutPassword))
    localStorage.setItem('isAuthenticated', 'true')

    return {
      success: true,
      user: userWithoutPassword,
    }
  }

  const logout = () => {
    setUser(null)
    setIsAuthenticated(false)
    setHasDetails(false)
    localStorage.removeItem('user')
    localStorage.removeItem('isAuthenticated')
    localStorage.removeItem('userDetails')
  }

  const hasUserDetails = () => {
    return hasDetails
  }

  const getUserDetails = () => {
    const userDetails = localStorage.getItem('userDetails')
    return userDetails ? JSON.parse(userDetails) : null
  }

  const saveUserDetails = (details) => {
    localStorage.setItem('userDetails', JSON.stringify(details))
    setHasDetails(true)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        loading,
        login,
        register,
        logout,
        hasUserDetails,
        getUserDetails,
        saveUserDetails,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

