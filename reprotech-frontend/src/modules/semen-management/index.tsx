import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { SemenManagementPage } from './pages/SemenManagementPage'

const SemenManagementModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<SemenManagementPage />} />
    </Routes>
  )
}

export default SemenManagementModule
