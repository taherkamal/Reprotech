import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { InternalMedicinePage } from './pages/InternalMedicinePage'

const InternalMedicineModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<InternalMedicinePage />} />
    </Routes>
  )
}

export default InternalMedicineModule
