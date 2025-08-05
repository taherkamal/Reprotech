import React from 'react'
import { Routes, Route } from 'react-router-dom'
import FertilizationPage from './pages/FertilizationPage'

const FertilizationModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<FertilizationPage />} />
    </Routes>
  )
}

export default FertilizationModule
