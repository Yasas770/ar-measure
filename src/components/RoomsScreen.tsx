import { useMemo } from 'react'
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import type { LengthUnit, Room } from '../types'
import { formatError, formatLength } from '../utils/formatLength'

interface RoomsScreenProps {
  rooms: Room[]
  unit: LengthUnit
  loading: boolean
  error: string | null
  onDeleteRoom: (roomId: string) => void
  onDeleteMeasurement: (roomId: string, measurementId: string) => void
}

const confirmDelete = (what: string, onConfirm: () => void): void =>
  Alert.alert(`Delete ${what}?`, 'This cannot be undone.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: onConfirm },
  ])

const keyOf = (room: Room): string => room.id

export const RoomsScreen = ({ rooms, unit, loading, error, onDeleteRoom, onDeleteMeasurement }: RoomsScreenProps) => {
  const { top } = useSafeAreaInsets()
  const rootStyle = useMemo(() => [styles.root, { paddingTop: top + 16 }], [top])

  if (loading) return <Text style={styles.status}>Loading…</Text>

  return (
    <View style={rootStyle}>
      <Text style={styles.heading}>Rooms</Text>
      {error && <Text style={styles.error}>{error}</Text>}
      {rooms.length === 0 ? (
        <Text style={styles.status}>No saved measurements yet. Measure something and tap Save.</Text>
      ) : (
        <FlatList
          data={rooms}
          keyExtractor={keyOf}
          contentContainerStyle={styles.list}
          renderItem={({ item: room }) => (
            <View style={styles.card}>
              <Pressable onLongPress={() => confirmDelete(`room "${room.name}"`, () => onDeleteRoom(room.id))}>
                <Text style={styles.roomName}>{room.name}</Text>
              </Pressable>
              {room.measurements.length === 0 && <Text style={styles.muted}>No measurements</Text>}
              {room.measurements.map((m) => (
                <Pressable
                  key={m.id}
                  style={styles.row}
                  onLongPress={() => confirmDelete(`"${m.label}"`, () => onDeleteMeasurement(room.id, m.id))}
                >
                  <Text style={styles.rowLabel}>{m.label}</Text>
                  <Text style={styles.rowValue}>
                    {formatLength(m.meters, unit)}
                    {m.errorMeters !== undefined && <Text style={styles.rowError}> {formatError(m.errorMeters, unit)}</Text>}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}
        />
      )}
      <Text style={styles.tip}>Long-press a room or measurement to delete it.</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#f6f6f6' },
  heading: { fontSize: 28, fontWeight: '700', color: '#111', paddingHorizontal: 20, marginBottom: 8 },
  list: { padding: 16, gap: 12 },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 16 },
  roomName: { fontSize: 18, fontWeight: '700', color: '#111', marginBottom: 8 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#e3e3e3',
  },
  rowLabel: { fontSize: 16, color: '#333', flexShrink: 1 },
  rowValue: { fontSize: 16, fontWeight: '600', color: '#111' },
  rowError: { fontSize: 13, fontWeight: '400', color: '#777' },
  muted: { color: '#888' },
  status: { padding: 20, fontSize: 16, color: '#555' },
  error: { color: '#c62828', paddingHorizontal: 20 },
  tip: { textAlign: 'center', color: '#999', fontSize: 12, paddingVertical: 8 },
})
