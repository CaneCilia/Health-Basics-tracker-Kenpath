import { useState } from 'react'
import { slots } from '../../utils/constants'
import { today } from '../../utils/date'
import { errorMessage } from '../../utils/errors'
import { saveReading, deleteReading } from '../../services/reading.service'
import Modal from '../common/Modal'
import Button from '../common/Button'
import Alert from '../common/Alert'
import Select from '../common/Select'
import Input from '../common/Input'
export default function ReadingForm({
  reading = {},
  remove,
  onClose,
  onSaved,
}) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const title = remove
    ? 'Delete reading'
    : reading.id
      ? 'Edit reading'
      : 'Add reading'
  async function submit(e) {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.currentTarget))
    setBusy(true)
    try {
      if (remove) await deleteReading(reading.id)
      else
        await saveReading(reading.id, {
          ...data,
          valueMgDl: Number(data.valueMgDl),
        })
      onSaved(remove ? 'Reading deleted.' : 'Reading saved.')
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
    }
  }
  return (
    <Modal {...{ title, onClose, busy }}>
      <form onSubmit={submit}>
        <Alert>{error}</Alert>
        {remove ? (
          <p>
            Delete the {reading.valueMgDl} mg/dL reading for{' '}
            {slots[reading.timeSlot][0].toLowerCase()} on {reading.readingDate}?
            This cannot be undone.
          </p>
        ) : (
          <>
            <Input
              label="Reading date (UTC)"
              name="readingDate"
              type="date"
              required
              defaultValue={reading.readingDate || today()}
              max={today()}
            />
            <Select
              label="Time slot"
              name="timeSlot"
              defaultValue={reading.timeSlot}
              options={Object.fromEntries(
                Object.entries(slots).map(([key, [name]]) => [key, name]),
              )}
            />
            <Input
              label="Glucose (mg/dL)"
              type="number"
              name="valueMgDl"
              required
              min={40}
              max={600}
              step={1}
              defaultValue={reading.valueMgDl}
              hint="Enter a whole number from 40 to 600."
            />
          </>
        )}
        <div className="actions">
          <Button variant="secondary" disabled={busy} onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant={remove ? 'danger' : ''}
            disabled={busy}
          >
            {busy ? 'Please wait…' : remove ? 'Delete' : 'Save reading'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
