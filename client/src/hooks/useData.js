import { useEffect, useState } from 'react'
import { errorMessage } from '../utils/errors'
export default function useData(load, ...params) {
  const [version, setVersion] = useState(0)
  const [state, set] = useState({})
  const key = JSON.stringify([version, ...params])
  useEffect(() => {
    let active = true
    load(...params)
      .then((data) => {
        if (active) set({ key, data })
      })
      .catch((error) => {
        if (active) set({ key, error: errorMessage(error) })
      })
    return () => {
      active = false
    }
  }, [load, key])
  return {
    ...(state.key === key ? state : {}),
    reload: () => setVersion((v) => v + 1),
  }
}
