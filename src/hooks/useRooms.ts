import { useCallback, useEffect, useReducer } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import type { Measurement, Room } from '../types'
import { createId } from '../utils/createId'

const STORAGE_KEY = 'ar-measure/rooms/v1'

interface RoomsState {
  rooms: Room[]
  loading: boolean
  error: string | null
}

type RoomsAction =
  | { type: 'loaded'; rooms: Room[] }
  | { type: 'failed'; error: string }
  | { type: 'addRoom'; room: Room }
  | { type: 'deleteRoom'; roomId: string }
  | { type: 'addMeasurement'; roomId: string; measurement: Measurement }
  | { type: 'deleteMeasurement'; roomId: string; measurementId: string }

const initialState: RoomsState = { rooms: [], loading: true, error: null }

const updateRoom = (rooms: Room[], roomId: string, update: (room: Room) => Room): Room[] =>
  rooms.map((room) => (room.id === roomId ? update(room) : room))

const reducer = (state: RoomsState, action: RoomsAction): RoomsState => {
  switch (action.type) {
    case 'loaded':
      return { rooms: action.rooms, loading: false, error: null }
    case 'failed':
      return { ...state, loading: false, error: action.error }
    case 'addRoom':
      return { ...state, rooms: [...state.rooms, action.room] }
    case 'deleteRoom':
      return { ...state, rooms: state.rooms.filter((r) => r.id !== action.roomId) }
    case 'addMeasurement':
      return {
        ...state,
        rooms: updateRoom(state.rooms, action.roomId, (room) => ({
          ...room,
          measurements: [action.measurement, ...room.measurements],
        })),
      }
    case 'deleteMeasurement':
      return {
        ...state,
        rooms: updateRoom(state.rooms, action.roomId, (room) => ({
          ...room,
          measurements: room.measurements.filter((m) => m.id !== action.measurementId),
        })),
      }
  }
}

const isRoomList = (value: unknown): value is Room[] =>
  Array.isArray(value) &&
  value.every(
    (r: unknown) =>
      typeof r === 'object' && r !== null && 'id' in r && 'name' in r && 'measurements' in r,
  )

export interface UseRoomsResult extends RoomsState {
  addRoom: (name: string) => string
  deleteRoom: (roomId: string) => void
  addMeasurement: (roomId: string, label: string, meters: number, errorMeters: number) => void
  deleteMeasurement: (roomId: string, measurementId: string) => void
}

export const useRooms = (): UseRoomsResult => {
  const [state, dispatch] = useReducer(reducer, initialState)

  useEffect(() => {
    let cancelled = false
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (cancelled) return
        const parsed: unknown = raw ? JSON.parse(raw) : []
        dispatch({ type: 'loaded', rooms: isRoomList(parsed) ? parsed : [] })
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
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state.rooms)).catch((err: unknown) =>
      dispatch({ type: 'failed', error: `Could not save: ${String(err)}` }),
    )
  }, [state.rooms, state.loading])

  const addRoom = useCallback((name: string): string => {
    const id = createId()
    dispatch({ type: 'addRoom', room: { id, name: name.trim(), measurements: [] } })
    return id
  }, [])

  const deleteRoom = useCallback((roomId: string): void => {
    dispatch({ type: 'deleteRoom', roomId })
  }, [])

  const addMeasurement = useCallback((roomId: string, label: string, meters: number, errorMeters: number): void => {
    dispatch({
      type: 'addMeasurement',
      roomId,
      measurement: { id: createId(), label: label.trim() || 'Measurement', meters, errorMeters, createdAt: Date.now() },
    })
  }, [])

  const deleteMeasurement = useCallback((roomId: string, measurementId: string): void => {
    dispatch({ type: 'deleteMeasurement', roomId, measurementId })
  }, [])

  return { ...state, addRoom, deleteRoom, addMeasurement, deleteMeasurement }
}
