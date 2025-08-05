import React from 'react'
import { Routes, Route } from 'react-router-dom'
import CalendarPage from './pages/CalendarPage'

const CalendarModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<CalendarPage />} />
    </Routes>
  )
}

export default CalendarModule
