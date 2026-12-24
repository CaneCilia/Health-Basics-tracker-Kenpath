import Input from '../common/Input'
import { today } from '../../utils/date'
export default function ReportFilters({ type, setType, date, setDate }) {
  return (
    <div className="row panel filters">
      <div className="segments">
        {Object.entries({
          daily: 'Daily',
          mtd: 'Month to date',
          monthly: 'Previous month',
        }).map(([value, label]) => (
          <button
            key={value}
            aria-pressed={value === type}
            onClick={() => setType(value)}
          >
            {label}
          </button>
        ))}
      </div>
      <Input
        label="Selected date (UTC)"
        type="date"
        max={today()}
        value={date}
        onChange={(e) => setDate(e.target.value)}
      />
    </div>
  )
}
