import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { PhenotypePage } from './pages/PhenotypePage'

const PhenotypeModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<PhenotypePage />} />
    </Routes>
  )
}

export default PhenotypeModule
