import React from 'react'
import { Routes, Route } from 'react-router-dom'
import EmbryoDetailPage from './pages/EmbryoDetailPage'

const EmbryoDetailModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<EmbryoDetailPage />} />
    </Routes>
  )
}

export default EmbryoDetailModule
