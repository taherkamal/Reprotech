import React from 'react'
import { Routes, Route } from 'react-router-dom'
import FarmManagementPage from './pages/FarmManagementPage'

const FarmManagementModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<FarmManagementPage />} />
    </Routes>
  )
}

export default FarmManagementModule
