import React from 'react'
import { Routes, Route } from 'react-router-dom'
import UltrasoundPage from './pages/UltrasoundPage'

const UltrasoundModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<UltrasoundPage />} />
    </Routes>
  )
}

export default UltrasoundModule
