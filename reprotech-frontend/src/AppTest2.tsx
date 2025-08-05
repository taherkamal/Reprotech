// Test imports to verify module resolution
import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import ProtectedRoute from './components/ProtectedRoute'
import React, { Suspense } from 'react'

// Test specific working modules
const Animals = React.lazy(() => import('./modules/animals'))
const Finance = React.lazy(() => import('./modules/finance'))

const LoadingSpinner = () => (
  <div className="flex items-center justify-center h-64">
    <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
  </div>
)

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<Dashboard />} />
          
          {/* Test Routes */}
          <Route path="modules/animals/*" element={
            <Suspense fallback={<LoadingSpinner />}>
              <Animals />
            </Suspense>
          } />
          <Route path="modules/finance/*" element={
            <Suspense fallback={<LoadingSpinner />}>
              <Finance />
            </Suspense>
          } />
        </Route>
      </Routes>
    </AuthProvider>
  )
}

export default App
