import { lazy, Suspense, useState } from 'react'
import ReportFilters from '../components/reports/ReportFilters'
import ReportSummary from '../components/reports/ReportSummary'
import Result from '../components/common/Result'
import { getReport } from '../services/report.service'
import useData from '../hooks/useData'
import { today, formatDate } from '../utils/date'
const DailyChart = lazy(() => import('../components/reports/DailyChart'))
function Period({ type, date }) {
  const state = useData(getReport, type, date)
  return (
    <Result state={state}>
      {({ report }) => (
        <>
          <h2>
            {formatDate(report.startDate)}
            {report.startDate !== report.endDate
              ? ' – ' + formatDate(report.endDate)
              : ''}
          </h2>
          <ReportSummary report={report} />
          {report.slots && report.total > 0 && (
            <Suspense fallback={null}>
              <DailyChart values={report.slots} />
            </Suspense>
          )}
        </>
      )}
    </Result>
  )
}
export default function Reports() {
  const [type, setType] = useState('daily')
  const [date, setDate] = useState(today)
  return (
    <>
      <h1>Reports</h1>
      <ReportFilters {...{ type, setType, date, setDate }} />
      {date && date <= today() ? (
        <Period {...{ type, date }} />
      ) : (
        <p role="alert">Choose a date through today.</p>
      )}
    </>
  )
}
