import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { ProcurementManagementPage } from './pages/ProcurementManagementPage'

const ProcurementManagementModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<ProcurementManagementPage />} />
    </Routes>
  )
}

export default ProcurementManagementModule
