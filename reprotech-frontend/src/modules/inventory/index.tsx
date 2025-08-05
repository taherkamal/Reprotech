import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { InventoryPage } from './pages/InventoryPage'

const InventoryModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<InventoryPage />} />
    </Routes>
  )
}

export default InventoryModule
