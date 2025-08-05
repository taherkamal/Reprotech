import React from 'react'
import { Routes, Route } from 'react-router-dom'
import UserManagementPage from './pages/UserManagementPage'
import RolePermissionsPage from './pages/RolePermissionsPage'

const AdminModule: React.FC = () => {
  return (
    <Routes>
      <Route index element={<UserManagementPage />} />
      <Route path="users" element={<UserManagementPage />} />
      <Route path="roles" element={<RolePermissionsPage />} />
    </Routes>
  )
}

export default AdminModule
