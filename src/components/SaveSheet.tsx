import { useCallback, useState } from 'react'
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import type { Room } from '../types'

interface SaveSheetProps {
  visible: boolean
  lengthText: string
  rooms: Room[]
  onAddRoom: (name: string) => string
  onCancel: () => void
  onSave: (roomId: string, label: string) => void
}

export const SaveSheet = ({ visible, lengthText, rooms, onAddRoom, onCancel, onSave }: SaveSheetProps) => {
  const [roomId, setRoomId] = useState<string | null>(() => rooms[rooms.length - 1]?.id ?? null)
  const [newRoomName, setNewRoomName] = useState('')
  const [label, setLabel] = useState('')

  const createRoom = useCallback((): void => {
    if (!newRoomName.trim()) return
    setRoomId(onAddRoom(newRoomName))
    setNewRoomName('')
  }, [newRoomName, onAddRoom])

  const save = useCallback((): void => {
    if (roomId) onSave(roomId, label)
  }, [roomId, label, onSave])

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <Text style={styles.title}>Save {lengthText}</Text>

          <Text style={styles.label}>What is it?</Text>
          <TextInput
            style={styles.input}
            value={label}
            onChangeText={setLabel}
            placeholder="e.g. Window width"
            placeholderTextColor="#999"
          />

          <Text style={styles.label}>Room</Text>
          {rooms.length === 0 && <Text style={styles.empty}>No rooms yet. Add one below.</Text>}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
            {rooms.map((room) => (
              <Pressable
                key={room.id}
                style={[styles.chip, room.id === roomId && styles.chipActive]}
                onPress={() => setRoomId(room.id)}
              >
                <Text style={[styles.chipText, room.id === roomId && styles.chipTextActive]}>{room.name}</Text>
              </Pressable>
            ))}
          </ScrollView>

          <View style={styles.newRoomRow}>
            <TextInput
              style={[styles.input, styles.newRoomInput]}
              value={newRoomName}
              onChangeText={setNewRoomName}
              placeholder="New room, e.g. Bedroom"
              placeholderTextColor="#999"
              onSubmitEditing={createRoom}
            />
            <Pressable style={styles.secondary} onPress={createRoom}>
              <Text style={styles.secondaryText}>Add</Text>
            </Pressable>
          </View>

          <View style={styles.actions}>
            <Pressable style={styles.secondary} onPress={onCancel}>
              <Text style={styles.secondaryText}>Cancel</Text>
            </Pressable>
            <Pressable style={[styles.primary, !roomId && styles.disabled]} onPress={save} disabled={!roomId}>
              <Text style={styles.primaryText}>Save</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { backgroundColor: '#fff', padding: 20, paddingBottom: 32, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 16, color: '#111' },
  label: { fontSize: 13, fontWeight: '600', color: '#555', marginTop: 12, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: '#111',
  },
  empty: { color: '#777', fontSize: 14 },
  chips: { gap: 8, paddingVertical: 4 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 18, backgroundColor: '#f0f0f0' },
  chipActive: { backgroundColor: '#111' },
  chipText: { color: '#111', fontSize: 15 },
  chipTextActive: { color: '#fff' },
  newRoomRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  newRoomInput: { flex: 1 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 24 },
  primary: { backgroundColor: '#111', paddingHorizontal: 22, paddingVertical: 12, borderRadius: 10 },
  primaryText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  secondary: { paddingHorizontal: 16, paddingVertical: 12, borderRadius: 10, backgroundColor: '#f0f0f0' },
  secondaryText: { color: '#111', fontSize: 16, fontWeight: '600' },
  disabled: { opacity: 0.4 },
})
