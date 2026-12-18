import { memo, useCallback } from 'react'
import { Pressable, StyleSheet, Text } from 'react-native'

interface RoomChipProps {
  id: string
  name: string
  selected: boolean
  onSelect: (id: string) => void
}

export const RoomChip = memo(({ id, name, selected, onSelect }: RoomChipProps) => {
  const press = useCallback((): void => onSelect(id), [id, onSelect])

  return (
    <Pressable
      style={selected ? styles.chipActive : styles.chip}
      onPress={press}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
    >
      <Text style={selected ? styles.textActive : styles.text}>{name}</Text>
    </Pressable>
  )
})

RoomChip.displayName = 'RoomChip'

const chip = { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20 }

const styles = StyleSheet.create({
  chip: { ...chip, backgroundColor: '#f0f0f0' },
  chipActive: { ...chip, backgroundColor: '#111' },
  text: { color: '#111', fontSize: 15 },
  textActive: { color: '#fff', fontSize: 15, fontWeight: '600' },
})
