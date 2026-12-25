import { useId } from 'react'

export default function Input({ label, hint, ...props }) {
  const id = useId()
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        aria-describedby={hint ? id + '-hint' : undefined}
        {...props}
      />
      {hint && <small id={id + '-hint'}>{hint}</small>}
    </div>
  )
}
