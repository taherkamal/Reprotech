import React from 'react'
import { Routes, Route } from 'react-router-dom'
import ComplianceManagementPage from './pages/ComplianceManagementPage'

const FarmComplianceModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<ComplianceManagementPage />} />
    </Routes>
  )
}

export default FarmComplianceModule
