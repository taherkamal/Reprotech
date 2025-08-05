import React from 'react'
import { Routes, Route } from 'react-router-dom'
import DataIntegrationPage from './pages/DataIntegrationPage'

const DataIntegrationModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<DataIntegrationPage />} />
    </Routes>
  )
}

export default DataIntegrationModule
