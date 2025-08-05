import React from 'react'
import { Routes, Route } from 'react-router-dom'
import IntegrationHubPage from './pages/IntegrationHubPage'

const IntegrationHubModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<IntegrationHubPage />} />
    </Routes>
  )
}

export default IntegrationHubModule
