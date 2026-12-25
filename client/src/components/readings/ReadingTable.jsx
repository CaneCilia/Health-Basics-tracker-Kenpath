import { Pencil, Trash2 } from 'lucide-react'
import { formatDate } from '../../utils/date'
import { slots } from '../../utils/constants'
import Button from '../common/Button'
import EmptyState from '../common/EmptyState'
export default function ReadingTable({ rows, open }) {
  if (!rows.length)
    return (
      <EmptyState>
        No readings yet. Add your first reading to get started.
      </EmptyState>
    )
  return (
    <div className="panel history">
      <table>
        <thead>
          <tr>
            <th>Date (UTC)</th>
            <th>Time slot</th>
            <th>Glucose</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>{formatDate(row.readingDate)}</td>
              <td>{slots[row.timeSlot][0]}</td>
              <td>
                <b>{row.valueMgDl}</b> <small>mg/dL</small>
              </td>
              <td>
                <div className="actions">
                  <Button
                    variant="icon"
                    aria-label="Edit reading"
                    onClick={() => open({ reading: row })}
                  >
                    <Pencil />
                  </Button>
                  <Button
                    variant="icon"
                    aria-label="Delete reading"
                    onClick={() => open({ reading: row, remove: true })}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
