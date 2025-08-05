import React from 'react'
import { Routes, Route } from 'react-router-dom'
import CustomersPage from './pages/CustomersPage'
import CustomerAnimalsPage from './pages/CustomerAnimalsPage'

const CustomersModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<CustomersPage />} />
      <Route path="animals/:customerId" element={<CustomerAnimalsPage />} />
    </Routes>
  )
}

export default CustomersModule
