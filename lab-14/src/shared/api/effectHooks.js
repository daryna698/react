import { useEffect, useState } from 'react'
import { useClient } from './client.js'

function useRequest(path) {
  const client = useClient()
  const [result, setResult] = useState(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    client
      .get(path, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) {
          setResult({ path, data, error: null })
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setResult({ path, data: undefined, error })
        }
      })

    return () => controller.abort()
  }, [client, path, attempt])

  const isPending = result === null || result.path !== path
  const error = isPending ? null : result.error

  return {
    data: isPending ? undefined : result.data,
    isPending,
    isError: error !== null,
    error,
    refetch: () => setAttempt((n) => n + 1),
  }
}

export function useMovies() {
  return useRequest('/movies')
}

export function useMovie(movieId) {
  return useRequest(`/movies/${movieId}`)
}

export function useMovieSessions(movieId) {
  return useRequest(`/sessions?movieId=${movieId}`)
}

export function useDaySessions(day) {
  return useRequest(`/sessions?day=${day}`)
}

export function useTickets() {
  return useRequest('/tickets')
}

export function useBooking(sessionId) {
  const client = useClient()
  const session = useRequest(`/sessions/${sessionId}`)
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState(null)

  function mutate(seats, { onSuccess, onError } = {}) {
    setIsPending(true)
    setError(null)

    client
      .post('/bookings', { sessionId, seats })
      .then((data) => {
        setIsPending(false)
        onSuccess?.(data)
      })
      .catch((err) => {
        setIsPending(false)
        setError(err)
        if (err.status === 409) {
          session.refetch()
        }
        onError?.(err)
      })
  }

  return {
    session,
    book: { mutate, isPending, isError: error !== null, error },
  }
}
