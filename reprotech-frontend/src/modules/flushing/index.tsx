import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { FlushingPage } from './pages/FlushingPage'

const FlushingModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<FlushingPage />} />
    </Routes>
  )
}

export default FlushingModule
