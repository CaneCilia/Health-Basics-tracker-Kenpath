import { useState } from 'react'
import Button from '../common/Button'
import ReadingTable from './ReadingTable'
const size = 10
export default function ReadingPages({ rows, open }) {
  const [page, setPage] = useState(1)
  const pages = Math.ceil(rows.length / size)
  const start = (page - 1) * size
  return (
    <>
      <ReadingTable rows={rows.slice(start, start + size)} open={open} />
      {pages > 1 && (
        <div className="row">
          <Button
            variant="secondary"
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </Button>
          <span aria-live="polite">
            Page {page} of {pages}
          </span>
          <Button
            variant="secondary"
            disabled={page === pages}
            onClick={() => setPage(page + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </>
  )
}
