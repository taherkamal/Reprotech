import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { SampleManagementPage } from './pages/SampleManagementPage'

const SampleManagementModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<SampleManagementPage />} />
    </Routes>
  )
}

export default SampleManagementModule
