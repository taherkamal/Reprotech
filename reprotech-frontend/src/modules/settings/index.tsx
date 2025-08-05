import React from 'react'
import { Routes, Route } from 'react-router-dom'
import SettingsPage from './pages/SettingsPage'

const SettingsModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<SettingsPage />} />
    </Routes>
  )
}

export default SettingsModule
