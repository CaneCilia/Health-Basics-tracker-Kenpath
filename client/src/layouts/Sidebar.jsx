import { NavLink } from 'react-router-dom'
import { LayoutDashboard, NotebookText, ChartColumn } from 'lucide-react'
import Brand from '../components/common/Brand'
export default function Sidebar() {
  return (
    <aside className="sidebar">
      <Brand />
      <nav>
        {[
          ['/', 'Dashboard', LayoutDashboard],
          ['/readings', 'Readings', NotebookText],
          ['/reports', 'Reports', ChartColumn],
        ].map(([url, label, Icon]) => (
          <NavLink key={url} to={url}>
            <Icon />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
