import Loader from './Loader'
import Alert from './Alert'
import Button from './Button'
export default function Result({ state, children }) {
  if (state.error)
    return (
      <div className="row">
        <Alert>{state.error}</Alert>
        <Button variant="secondary" onClick={state.reload}>
          Try again
        </Button>
      </div>
    )
  return state.data ? children(state.data) : <Loader />
}
