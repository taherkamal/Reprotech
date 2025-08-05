import React from 'react'
import { Routes, Route } from 'react-router-dom'

const ClinicalHubDashboard: React.FC = () => {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4"></h1>
      <div className="bg-white p-6 rounded-lg shadow">
        <p className="text-gray-600">clinical hub management system</p>
      </div>
    </div>
  )
}

const ClinicalHubModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<ClinicalHubDashboard />} />
    </Routes>
  )
}

export default ClinicalHubModule
