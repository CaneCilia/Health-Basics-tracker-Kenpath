import {
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  ListChecks,
} from 'lucide-react'
import StatCard from '../dashboard/StatCard'
import DailySlots from '../dashboard/DailySlots'
import EmptyState from '../common/EmptyState'
export default function ReportSummary({ report }) {
  return (
    <>
      <div className="stats">
        <StatCard
          label="Highest"
          value={report.highest}
          icon={ArrowUpRight}
          unit="mg/dL"
        />
        <StatCard
          label="Lowest"
          value={report.lowest}
          icon={ArrowDownRight}
          unit="mg/dL"
        />
        <StatCard
          label="Average"
          value={report.average?.toFixed(1)}
          icon={Activity}
          unit="mg/dL"
        />
        <StatCard
          label="Readings"
          value={report.total}
          icon={ListChecks}
          unit={report.type === 'daily' ? 'of 4 slots' : 'total'}
        />
      </div>
      {report.slots ? (
        <DailySlots values={report.slots} />
      ) : (
        !report.total && <EmptyState>{report.message}</EmptyState>
      )}
    </>
  )
}
