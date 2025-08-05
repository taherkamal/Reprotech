import React from 'react'
import { Routes, Route } from 'react-router-dom'
import AnimalAssignmentsPage from './pages/AnimalAssignmentsPage'

const AnimalAssignmentsModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<AnimalAssignmentsPage />} />
    </Routes>
  )
}

export default AnimalAssignmentsModule
