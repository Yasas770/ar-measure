import { useCallback, useEffect, useReducer } from 'react'
import type { CapturedPoint, Reference } from '../types'

export type CaptureProblem = 'noSurface' | 'moving'

interface SessionState {
  points: CapturedPoint[]
  problem: CaptureProblem | null
  check: Reference | null
}

type SessionAction =
  | { type: 'added'; point: CapturedPoint }
  | { type: 'failed'; problem: CaptureProblem }
  | { type: 'problemSeen' }
  | { type: 'undo' }
  | { type: 'reset' }
  | { type: 'startCheck'; reference: Reference }
  | { type: 'endCheck' }

const initialState: SessionState = { points: [], problem: null, check: null }

// Long enough to read a short sentence, short enough not to linger over the next attempt.
const PROBLEM_VISIBLE_MS = 3000

const reducer = (state: SessionState, action: SessionAction): SessionState => {
  switch (action.type) {
    case 'added':
      return state.points.length >= 2 ? state : { ...state, points: [...state.points, action.point], problem: null }
    case 'failed':
      return { ...state, problem: action.problem }
    case 'problemSeen':
      return { ...state, problem: null }
    case 'undo':
      return { ...state, points: state.points.slice(0, -1), problem: null }
    case 'reset':
      return { ...state, points: [], problem: null }
    case 'startCheck':
      return { points: [], problem: null, check: action.reference }
    case 'endCheck':
      return { points: [], problem: null, check: null }
  }
}

export interface UseMeasureSessionResult extends SessionState {
  addPoint: (point: CapturedPoint) => void
  fail: (problem: CaptureProblem) => void
  undo: () => void
  reset: () => void
  startCheck: (reference: Reference) => void
  endCheck: () => void
}

export const useMeasureSession = (): UseMeasureSessionResult => {
  const [state, dispatch] = useReducer(reducer, initialState)

  useEffect(() => {
    if (!state.problem) return
    const id = setTimeout(() => dispatch({ type: 'problemSeen' }), PROBLEM_VISIBLE_MS)
    return () => clearTimeout(id)
  }, [state.problem])

  const addPoint = useCallback((point: CapturedPoint): void => dispatch({ type: 'added', point }), [])
  const fail = useCallback((problem: CaptureProblem): void => dispatch({ type: 'failed', problem }), [])
  const undo = useCallback((): void => dispatch({ type: 'undo' }), [])
  const reset = useCallback((): void => dispatch({ type: 'reset' }), [])
  const startCheck = useCallback((reference: Reference): void => dispatch({ type: 'startCheck', reference }), [])
  const endCheck = useCallback((): void => dispatch({ type: 'endCheck' }), [])

  return { ...state, addPoint, fail, undo, reset, startCheck, endCheck }
}
