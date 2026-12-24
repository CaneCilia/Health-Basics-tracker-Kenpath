import { ClipboardList } from 'lucide-react'
export default function EmptyState({ children }) {
  return (
    <div className="empty">
      <ClipboardList size={32} />
      <p>{children}</p>
    </div>
  )
}
