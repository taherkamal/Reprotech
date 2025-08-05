import React from 'react'
import { Routes, Route } from 'react-router-dom'
import SNPAnalysisPage from './pages/SNPAnalysisPage'

const SnpAnalysisModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<SNPAnalysisPage />} />
    </Routes>
  )
}

export default SnpAnalysisModule
