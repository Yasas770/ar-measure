import { useMemo } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import type { LengthUnit, Reference } from '../types'
import { checkOffset, isInsideEstimate } from '../utils/checkSummary'
import { formatError, formatExact, formatLength, formatSigned } from '../utils/formatLength'

interface CheckResultProps {
  reference: Reference
  measuredMeters: number
  errorMeters: number
  unit: LengthUnit
  bottom: number
  onAgain: () => void
  onDone: () => void
}

export const CheckResult = ({ reference, measuredMeters, errorMeters, unit, bottom, onAgain, onDone }: CheckResultProps) => {
  const check = useMemo(
    () => ({ trueMeters: reference.meters, measuredMeters, errorMeters }),
    [reference.meters, measuredMeters, errorMeters],
  )
  const cardStyle = useMemo(() => [styles.card, { bottom }], [bottom])
  const offset = checkOffset(check)
  const inside = isInsideEstimate(check)
  const percent = (Math.abs(offset) / reference.meters) * 100

  return (
    <View style={cardStyle}>
      <Text style={styles.caption}>
        {reference.name} · {reference.edge}
      </Text>

      <View style={styles.numbers}>
        <View style={styles.number}>
          <Text style={styles.numberLabel}>App</Text>
          <Text style={styles.numberValue}>{formatLength(measuredMeters, unit)}</Text>
          <Text style={styles.numberSub}>{formatError(errorMeters, unit)}</Text>
        </View>
        <View style={styles.number}>
          <Text style={styles.numberLabel}>Real</Text>
          <Text style={styles.numberValue}>{formatExact(reference.meters, unit)}</Text>
        </View>
      </View>

      <View style={inside ? styles.verdictGood : styles.verdictOff}>
        <Text style={styles.verdictTitle}>
          Off by {formatSigned(offset, unit)} ({percent.toFixed(1)}%)
        </Text>
        <Text style={styles.verdictBody}>
          {inside
            ? 'Inside the ± estimate. Saved to your checks.'
            : 'Outside the ± estimate. Saved to your checks. Try brighter light, or hold the phone closer and steadier.'}
        </Text>
      </View>

      <View style={styles.actions}>
        <Pressable style={styles.secondary} onPress={onAgain}>
          <Text style={styles.secondaryText}>Measure again</Text>
        </Pressable>
        <Pressable style={styles.primary} onPress={onDone}>
          <Text style={styles.primaryText}>Done</Text>
        </Pressable>
      </View>
    </View>
  )
}

const verdict = { padding: 12, borderRadius: 12, gap: 2, marginTop: 16 }

const styles = StyleSheet.create({
  card: { position: 'absolute', left: 16, right: 16, backgroundColor: '#fff', borderRadius: 20, padding: 20 },
  caption: { fontSize: 14, fontWeight: '600', color: '#555' },
  numbers: { flexDirection: 'row', gap: 16, marginTop: 12 },
  number: { flex: 1 },
  numberLabel: { fontSize: 13, color: '#555' },
  numberValue: { fontSize: 26, fontWeight: '700', color: '#111', fontVariant: ['tabular-nums'] },
  numberSub: { fontSize: 14, color: '#555', fontVariant: ['tabular-nums'] },
  verdictGood: { ...verdict, backgroundColor: '#E6F4EA' },
  verdictOff: { ...verdict, backgroundColor: '#FEF3E2' },
  verdictTitle: { fontSize: 16, fontWeight: '700', color: '#111' },
  verdictBody: { fontSize: 14, lineHeight: 20, color: '#333' },
  actions: { flexDirection: 'row', gap: 12, marginTop: 16 },
  primary: { flex: 1, alignItems: 'center', backgroundColor: '#111', paddingVertical: 14, borderRadius: 12 },
  primaryText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  secondary: { flex: 1, alignItems: 'center', backgroundColor: '#f0f0f0', paddingVertical: 14, borderRadius: 12 },
  secondaryText: { color: '#111', fontSize: 16, fontWeight: '600' },
})
