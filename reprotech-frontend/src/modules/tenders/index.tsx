import React from 'react'
import { Routes, Route } from 'react-router-dom'
import TenderManagementPage from './pages/TenderManagementPage'

const TendersModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<TenderManagementPage />} />
    </Routes>
  )
}

export default TendersModule
