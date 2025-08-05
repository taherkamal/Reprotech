import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { InventoryAnalyticsPage } from './pages/InventoryAnalyticsPage'

const InventoryAnalyticsModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<InventoryAnalyticsPage />} />
    </Routes>
  )
}

export default InventoryAnalyticsModule
