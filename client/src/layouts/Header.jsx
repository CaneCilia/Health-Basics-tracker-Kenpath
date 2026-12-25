import { LogOut, CircleUserRound } from 'lucide-react'
import useAuth from '../hooks/useAuth'
import Button from '../components/common/Button'
import Brand from '../components/common/Brand'
export default function Header() {
  const { user, logout } = useAuth()
  return (
    <header>
      <Brand />
      <div className="actions">
        <CircleUserRound />
        <span>{user.email}</span>
      </div>
      <Button variant="secondary" onClick={logout}>
        <LogOut />
        Sign out
      </Button>
    </header>
  )
}
