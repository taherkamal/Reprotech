import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { AnalyticsDashboardPage } from './pages/AnalyticsDashboardPage'

const AnalyticsDashboardModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<AnalyticsDashboardPage />} />
    </Routes>
  )
}

export default AnalyticsDashboardModule
