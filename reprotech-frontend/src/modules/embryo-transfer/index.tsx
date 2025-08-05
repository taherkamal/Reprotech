import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { EmbryoTransferPage } from './pages/EmbryoTransferPage'
import TransferDetailPage from './pages/TransferDetailPage'

const EmbryoTransferModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<EmbryoTransferPage />} />
      <Route path="detail/:id" element={<TransferDetailPage />} />
    </Routes>
  )
}

export default EmbryoTransferModule
