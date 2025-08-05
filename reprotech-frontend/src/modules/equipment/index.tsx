import React from 'react'
import { Routes, Route } from 'react-router-dom'
import EquipmentPage from './pages/EquipmentPage'

const EquipmentModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<EquipmentPage />} />
    </Routes>
  )
}

export default EquipmentModule
