import { slots } from '../../utils/constants'
export default function DailySlots({ values }) {
  return (
    <section className="panel">
      <h2>Daily readings</h2>
      {Object.entries(slots).map(([key, [name, Icon]]) => (
        <div key={key} className="row slot">
          <span className="actions">
            <Icon />
            {name}
          </span>
          {values[key] == null ? (
            <p>Not recorded</p>
          ) : (
            <b>
              {values[key]} <small>mg/dL</small>
            </b>
          )}
        </div>
      ))}
    </section>
  )
}
