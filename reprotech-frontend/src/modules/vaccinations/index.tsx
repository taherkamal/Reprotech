import React from 'react'
import { Routes, Route } from 'react-router-dom'
import VaccinationsPage from './pages/VaccinationsPage'

const VaccinationsModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<VaccinationsPage />} />
    </Routes>
  )
}

export default VaccinationsModule
