export default function Select({ label, options, ...props }) {
  return (
    <label>
      {label}
      <select {...props}>
        {Object.entries(options).map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
    </label>
  )
}
