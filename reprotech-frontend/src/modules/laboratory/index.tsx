import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { LaboratoryPage } from './pages/LaboratoryPage'

const LaboratoryModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<LaboratoryPage />} />
    </Routes>
  )
}

export default LaboratoryModule
