import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, ArrowRight } from 'lucide-react'
import { today, formatDate } from '../utils/date'
import { getReport } from '../services/report.service'
import useData from '../hooks/useData'
import Button from '../components/common/Button'
import Result from '../components/common/Result'
import ReportSummary from '../components/reports/ReportSummary'
import ReadingForm from '../components/readings/ReadingForm'
export default function Dashboard() {
  const [adding, setAdding] = useState(false)
  const date = today()
  const state = useData(getReport, 'daily', date)
  return (
    <>
      <div className="row">
        <div>
          <h1>Dashboard</h1>
          <p>{formatDate(date)} · UTC</p>
        </div>
        <Button onClick={() => setAdding(true)}>
          <Plus />
          Add reading
        </Button>
      </div>
      <div className="row">
        <h2>Today’s overview</h2>
        <Link className="actions" to="/reports">
          View reports <ArrowRight />
        </Link>
      </div>
      <Result state={state}>
        {({ report }) => <ReportSummary report={report} />}
      </Result>
      <Link to="/readings">Manage readings</Link>
      {adding && (
        <ReadingForm
          onClose={() => setAdding(false)}
          onSaved={() => {
            setAdding(false)
            state.reload()
          }}
        />
      )}
    </>
  )
}
