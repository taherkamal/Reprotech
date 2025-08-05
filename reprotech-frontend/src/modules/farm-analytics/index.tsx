import React from 'react'
import { Routes, Route } from 'react-router-dom'
import FarmAnalyticsPage from './pages/FarmAnalyticsPage'

const FarmAnalyticsModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<FarmAnalyticsPage />} />
    </Routes>
  )
}

export default FarmAnalyticsModule
