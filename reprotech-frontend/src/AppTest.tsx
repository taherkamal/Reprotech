import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import ProtectedRoute from './components/ProtectedRoute'
import React, { Suspense } from 'react'

// Test with just the working modules
const Animals = React.lazy(() => import('./modules/animals'))
const Finance = React.lazy(() => import('./modules/finance'))
const Admin = React.lazy(() => import('./modules/admin'))

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <Layout>
                <Suspense fallback={<div className="flex items-center justify-center h-64"><div className="text-lg">Loading...</div></div>}>
                  <Routes>
                    <Route index element={<Dashboard />} />
                    <Route path="dashboard" element={<Dashboard />} />
                    
                    {/* Test Routes */}
                    <Route path="animals/*" element={<Animals />} />
                    <Route path="finance/*" element={<Finance />} />
                    <Route path="admin/*" element={<Admin />} />
                  </Routes>
                </Suspense>
              </Layout>
            </ProtectedRoute>
          }
        />
      </Routes>
    </AuthProvider>
  )
}

export default App
