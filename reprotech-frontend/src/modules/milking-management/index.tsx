import React from 'react'
import { Routes, Route } from 'react-router-dom'
import MilkingManagementPage from './pages/MilkingManagementPage'

const MilkingManagementModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<MilkingManagementPage />} />
    </Routes>
  )
}

export default MilkingManagementModule
