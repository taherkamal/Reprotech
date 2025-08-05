import React from 'react'
import { Routes, Route } from 'react-router-dom'
import FinancePage from './pages/FinancePage'
import BudgetManagementPage from './pages/BudgetManagementPage'
import TaxManagementPage from './pages/TaxManagementPage'

const FinanceModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<FinancePage />} />
      <Route path="budget" element={<BudgetManagementPage />} />
      <Route path="tax" element={<TaxManagementPage />} />
    </Routes>
  )
}

export default FinanceModule
