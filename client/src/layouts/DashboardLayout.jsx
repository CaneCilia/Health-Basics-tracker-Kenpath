import { Outlet } from 'react-router-dom'
import Header from './Header'
import Sidebar from './Sidebar'
export default function DashboardLayout() {
  return (
    <div className="shell">
      <Sidebar />
      <Header />
      <main className="content stack">
        <Outlet />
      </main>
    </div>
  )
}
