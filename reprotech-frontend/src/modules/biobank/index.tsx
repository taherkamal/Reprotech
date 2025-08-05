import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { BiobankPage } from './pages/BiobankPage'

const BiobankModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<BiobankPage />} />
    </Routes>
  )
}

export default BiobankModule
