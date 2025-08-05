import React from 'react'
import { Routes, Route } from 'react-router-dom'
import GenomicIntelligencePage from './pages/GenomicIntelligencePage'

const GenomicIntelligenceModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<GenomicIntelligencePage />} />
    </Routes>
  )
}

export default GenomicIntelligenceModule
