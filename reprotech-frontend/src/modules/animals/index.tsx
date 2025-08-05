import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { AnimalsPage } from './pages/AnimalsPage'
import { AnimalProfilePage } from './pages/AnimalProfilePage'
import { EnhancedAnimalProfilePage } from './pages/EnhancedAnimalProfilePage'

const AnimalsModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<AnimalsPage />} />
      <Route path="profile/:id" element={<AnimalProfilePage />} />
      <Route path="enhanced-profile/:id" element={<EnhancedAnimalProfilePage />} />
    </Routes>
  )
}

export default AnimalsModule
