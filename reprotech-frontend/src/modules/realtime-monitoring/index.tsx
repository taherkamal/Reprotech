import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { RealtimeMonitoringPage } from './pages/RealtimeMonitoringPage'

const RealtimeMonitoringModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<RealtimeMonitoringPage />} />
    </Routes>
  )
}

export default RealtimeMonitoringModule
