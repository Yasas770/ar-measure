import { useCallback, useRef, useState } from 'react'
import type { ComponentRef } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import type { Room } from '../types'
import { KeyboardSheet } from './KeyboardSheet'
import { RoomChip } from './RoomChip'
import { sheetStyles } from './sheetStyles'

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
  const newRoomRef = useRef<ComponentRef<typeof TextInput>>(null)

  const hasRooms = rooms.length > 0
  const typedRoom = newRoomName.trim()
  const selectedRoom = typedRoom ? null : (rooms.find((room) => room.id === roomId) ?? null)
  const targetName = typedRoom || selectedRoom?.name

  const selectRoom = useCallback((id: string): void => {
    setRoomId(id)
    setNewRoomName('')
  }, [])

  const createRoom = useCallback((): void => {
    if (!typedRoom) return
    setRoomId(onAddRoom(typedRoom))
    setNewRoomName('')
  }, [typedRoom, onAddRoom])

  const save = useCallback((): void => {
    const id = typedRoom ? onAddRoom(typedRoom) : selectedRoom?.id
    if (id) onSave(id, label.trim())
  }, [typedRoom, selectedRoom, label, onAddRoom, onSave])

  const focusNewRoom = useCallback((): void => newRoomRef.current?.focus(), [])

  const footer = (
    <>
      <Pressable style={sheetStyles.secondary} onPress={onCancel}>
        <Text style={sheetStyles.secondaryText}>Cancel</Text>
      </Pressable>
      <Pressable
        style={targetName ? sheetStyles.primary : sheetStyles.primaryDisabled}
        onPress={save}
        disabled={!targetName}
      >
        <Text style={sheetStyles.primaryText} numberOfLines={1}>
          {targetName ? `Save to ${targetName}` : 'Add a room to save'}
        </Text>
      </Pressable>
    </>
  )

  return (
    <KeyboardSheet visible={visible} title={`Save ${lengthText}`} onClose={onCancel} footer={footer}>
      <Text style={sheetStyles.label}>What is it? (optional)</Text>
      <TextInput
        style={sheetStyles.input}
        value={label}
        onChangeText={setLabel}
        placeholder="e.g. Window width"
        placeholderTextColor="#999"
        autoCapitalize="sentences"
        returnKeyType={hasRooms ? 'done' : 'next'}
        submitBehavior={hasRooms ? 'blurAndSubmit' : 'submit'}
        onSubmitEditing={hasRooms ? undefined : focusNewRoom}
      />

      <Text style={sheetStyles.label}>Room</Text>
      {hasRooms && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.chips}
        >
          {rooms.map((room) => (
            <RoomChip
              key={room.id}
              id={room.id}
              name={room.name}
              selected={room.id === selectedRoom?.id}
              onSelect={selectRoom}
            />
          ))}
        </ScrollView>
      )}

      <View style={hasRooms ? styles.newRoomRowSpaced : sheetStyles.row}>
        <TextInput
          ref={newRoomRef}
          style={sheetStyles.inputFlex}
          value={newRoomName}
          onChangeText={setNewRoomName}
          placeholder={hasRooms ? 'Or add a new room' : 'Name your first room, e.g. Bedroom'}
          placeholderTextColor="#999"
          autoCapitalize="words"
          returnKeyType="done"
          onSubmitEditing={createRoom}
        />
        <Pressable
          style={typedRoom ? sheetStyles.secondary : sheetStyles.secondaryDisabled}
          onPress={createRoom}
          disabled={!typedRoom}
        >
          <Text style={sheetStyles.secondaryText}>Add</Text>
        </Pressable>
      </View>
    </KeyboardSheet>
  )
}

const styles = StyleSheet.create({
  chips: { gap: 8, paddingVertical: 2 },
  newRoomRowSpaced: { flexDirection: 'row', gap: 8, marginTop: 12 },
})
