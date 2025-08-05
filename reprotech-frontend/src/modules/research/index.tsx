import React from 'react'
import { Routes, Route } from 'react-router-dom'
import ResearchPage from './pages/ResearchPage'

const ResearchModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<ResearchPage />} />
    </Routes>
  )
}

export default ResearchModule
