import React from 'react'
import { Routes, Route } from 'react-router-dom'
import MediaPreparationPage from './pages/MediaPreparationPage'
import MediaDashboard from './pages/MediaDashboard'
import MediaManagementPage from './pages/MediaManagementPage'

const MediaPreparationModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<MediaPreparationPage />} />
      <Route path="dashboard" element={<MediaDashboard />} />
      <Route path="management" element={<MediaManagementPage />} />
    </Routes>
  )
}

export default MediaPreparationModule
