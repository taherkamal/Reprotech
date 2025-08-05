import React from 'react'
import { Routes, Route } from 'react-router-dom'
import FatteningManagementPage from './pages/FatteningManagementPage'

const FatteningManagementModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<FatteningManagementPage />} />
    </Routes>
  )
}

export default FatteningManagementModule
