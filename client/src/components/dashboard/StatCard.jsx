export default function StatCard({ label, value, icon: Icon, unit }) {
  return (
    <article className="panel stat">
      <div className="row">
        <p>{label}</p>
        <Icon />
      </div>
      <strong>{value ?? '—'}</strong> <small>{unit}</small>
    </article>
  )
}
