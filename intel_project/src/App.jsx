import { useState } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext'
import Login from './components/Login'
import Register from './components/Register'
import UserDetailsForm from './components/UserDetailsForm'
import ChatApp from './components/ChatApp'

function AppContent() {
  try {
    const { isAuthenticated, loading, hasUserDetails } = useAuth()
    const [showRegister, setShowRegister] = useState(false)

    if (loading) {
      return (
        <div className="flex items-center justify-center h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading...</p>
          </div>
        </div>
      )
    }

    // Show Login/Register if not authenticated
    if (!isAuthenticated) {
      return showRegister ? (
        <Register onSwitchToLogin={() => setShowRegister(false)} />
      ) : (
        <Login onSwitchToRegister={() => setShowRegister(true)} />
      )
    }

    // Show UserDetailsForm if authenticated but details not filled
    if (!hasUserDetails()) {
      return <UserDetailsForm />
    }

    // Show ChatApp if authenticated and details are filled
    return <ChatApp />
  } catch (error) {
    console.error('AppContent error:', error)
    return (
      <div className="flex items-center justify-center h-screen bg-red-50">
        <div className="text-center p-8">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Error Loading App</h1>
          <p className="text-red-500 mb-4">{error.message}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-red-500 text-white px-4 py-2 rounded"
          >
            Reload
          </button>
        </div>
      </div>
    )
  }
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App

