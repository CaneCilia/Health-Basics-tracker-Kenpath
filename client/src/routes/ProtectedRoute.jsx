import { Navigate, Outlet } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
export default function ProtectedRoute() {
  return useAuth().user ? <Outlet /> : <Navigate to="/login" replace />
}
