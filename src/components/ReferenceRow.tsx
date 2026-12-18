import { memo, useCallback } from 'react'
import { Pressable, StyleSheet, Text } from 'react-native'
import type { LengthUnit, Reference } from '../types'
import { formatExact } from '../utils/formatLength'

interface ReferenceRowProps {
  reference: Reference
  unit: LengthUnit
  onPick: (reference: Reference) => void
}

export const ReferenceRow = memo(({ reference, unit, onPick }: ReferenceRowProps) => {
  const press = useCallback((): void => onPick(reference), [reference, onPick])

  return (
    <Pressable style={styles.row} onPress={press} accessibilityRole="button">
      <Text style={styles.name}>
        {reference.name}
        <Text style={styles.edge}> · {reference.edge}</Text>
      </Text>
      <Text style={styles.size}>{formatExact(reference.meters, unit)}</Text>
    </Pressable>
  )
})

ReferenceRow.displayName = 'ReferenceRow'

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#f4f4f4',
  },
  name: { fontSize: 16, fontWeight: '600', color: '#111' },
  edge: { fontWeight: '400', color: '#555' },
  size: { fontSize: 16, color: '#111', fontVariant: ['tabular-nums'] },
})
