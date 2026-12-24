import { useEffect, useRef, useId } from 'react'
import { X } from 'lucide-react'
import Button from './Button'
export default function Modal({ title, onClose, children, busy }) {
  const ref = useRef(null)
  const id = useId()
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault()
        if (!busy) onClose()
      }}
    >
      <div className="row">
        <h2 id={id}>{title}</h2>
        <Button
          aria-label="Close"
          disabled={busy}
          variant="icon"
          onClick={onClose}
        >
          <X />
        </Button>
      </div>
      {children}
    </dialog>
  )
}
