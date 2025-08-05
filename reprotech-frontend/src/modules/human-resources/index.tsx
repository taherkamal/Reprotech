import React from 'react'
import { Routes, Route } from 'react-router-dom'
import HumanResourcesPage from './pages/HumanResourcesPage'

const HumanResourcesModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<HumanResourcesPage />} />
    </Routes>
  )
}

export default HumanResourcesModule
