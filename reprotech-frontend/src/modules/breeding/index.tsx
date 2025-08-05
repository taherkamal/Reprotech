import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { BreedingPage } from './pages/BreedingPage'

const BreedingModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<BreedingPage />} />
    </Routes>
  )
}

export default BreedingModule
