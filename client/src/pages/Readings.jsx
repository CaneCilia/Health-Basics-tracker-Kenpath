import { useState } from 'react'
import { Plus } from 'lucide-react'
import useData from '../hooks/useData'
import { listReadings } from '../services/reading.service'
import ReadingPages from '../components/readings/ReadingPages'
import ReadingForm from '../components/readings/ReadingForm'
import Button from '../components/common/Button'
import Result from '../components/common/Result'
import Alert from '../components/common/Alert'
export default function Readings() {
  const state = useData(listReadings)
  const [modal, setModal] = useState(null)
  const [notice, setNotice] = useState('')
  function open(value) {
    setNotice('')
    setModal(value)
  }
  return (
    <>
      <div className="row">
        <h1>Readings</h1>
        <Button onClick={() => open({})}>
          <Plus />
          Add reading
        </Button>
      </div>
      <Alert success>{notice}</Alert>
      <Result state={state}>
        {({ readings }) => <ReadingPages rows={readings} open={open} />}
      </Result>
      {modal && (
        <ReadingForm
          {...modal}
          onClose={() => setModal(null)}
          onSaved={(message) => {
            setModal(null)
            setNotice(message)
            state.reload()
          }}
        />
      )}
    </>
  )
}
