import React from 'react'
import { Routes, Route } from 'react-router-dom'
import OPUPage from './pages/OPUPage'

const OPUModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<OPUPage />} />
    </Routes>
  )
}

export default OPUModule
