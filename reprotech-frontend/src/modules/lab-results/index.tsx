import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { LabResultsPage } from './pages/LabResultsPage'

const LabResultsModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<LabResultsPage />} />
    </Routes>
  )
}

export default LabResultsModule
