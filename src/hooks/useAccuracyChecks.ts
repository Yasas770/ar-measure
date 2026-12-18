import { useCallback, useEffect, useReducer } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import type { AccuracyCheck } from '../types'
import { createId } from '../utils/createId'

const STORAGE_KEY = 'ar-measure/checks/v1'

interface ChecksState {
  checks: AccuracyCheck[]
  loading: boolean
  error: string | null
}

type ChecksAction =
  | { type: 'loaded'; checks: AccuracyCheck[] }
  | { type: 'failed'; error: string }
  | { type: 'added'; check: AccuracyCheck }
  | { type: 'cleared' }

const initialState: ChecksState = { checks: [], loading: true, error: null }

const reducer = (state: ChecksState, action: ChecksAction): ChecksState => {
  switch (action.type) {
    case 'loaded':
      return { checks: action.checks, loading: false, error: null }
    case 'failed':
      return { ...state, loading: false, error: action.error }
    case 'added':
      return { ...state, checks: [action.check, ...state.checks] }
    case 'cleared':
      return { ...state, checks: [] }
  }
}

const isCheckList = (value: unknown): value is AccuracyCheck[] =>
  Array.isArray(value) &&
  value.every(
    (c: unknown) =>
      typeof c === 'object' && c !== null && 'trueMeters' in c && 'measuredMeters' in c && 'errorMeters' in c,
  )

export type NewCheck = Omit<AccuracyCheck, 'id' | 'createdAt'>

export interface UseAccuracyChecksResult extends ChecksState {
  addCheck: (check: NewCheck) => void
  clearChecks: () => void
}

export const useAccuracyChecks = (): UseAccuracyChecksResult => {
  const [state, dispatch] = useReducer(reducer, initialState)

  useEffect(() => {
    let cancelled = false
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (cancelled) return
        const parsed: unknown = raw ? JSON.parse(raw) : []
        dispatch({ type: 'loaded', checks: isCheckList(parsed) ? parsed : [] })
      })
      .catch((err: unknown) => {
        if (!cancelled) dispatch({ type: 'failed', error: String(err) })
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (state.loading) return
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state.checks)).catch((err: unknown) =>
      dispatch({ type: 'failed', error: `Could not save: ${String(err)}` }),
    )
  }, [state.checks, state.loading])

  const addCheck = useCallback((check: NewCheck): void => {
    dispatch({ type: 'added', check: { ...check, id: createId(), createdAt: Date.now() } })
  }, [])

  const clearChecks = useCallback((): void => dispatch({ type: 'cleared' }), [])

  return { ...state, addCheck, clearChecks }
}
