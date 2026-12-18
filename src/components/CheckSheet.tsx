import { useCallback, useState } from 'react'
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { REFERENCES } from '../references'
import type { LengthUnit, Reference } from '../types'
import type { CheckSummary } from '../utils/checkSummary'
import { KeyboardSheet } from './KeyboardSheet'
import { ReferenceRow } from './ReferenceRow'
import { sheetStyles } from './sheetStyles'

interface CheckSheetProps {
  visible: boolean
  unit: LengthUnit
  summary: CheckSummary | null
  onStart: (reference: Reference) => void
  onClear: () => void
  onClose: () => void
}

const METERS_PER_INCH = 0.0254
// A visible bias under this is within what a handful of checks can show by chance.
const BIAS_WORTH_MENTIONING_PERCENT = 2
const MIN_CHECKS_FOR_BIAS = 3

const parseLength = (text: string, unit: LengthUnit): number | null => {
  const value = Number(text.replace(',', '.'))
  if (!Number.isFinite(value) || value <= 0) return null
  return unit === 'metric' ? value / 100 : value * METERS_PER_INCH
}

export const CheckSheet = ({ visible, unit, summary, onStart, onClear, onClose }: CheckSheetProps) => {
  const [custom, setCustom] = useState('')
  const customMeters = parseLength(custom, unit)

  const startCustom = useCallback((): void => {
    if (customMeters === null) return
    onStart({ id: 'custom', name: 'Your object', edge: 'measured length', meters: customMeters })
  }, [customMeters, onStart])

  const footer = (
    <Pressable style={styles.close} onPress={onClose}>
      <Text style={sheetStyles.secondaryText}>Close</Text>
    </Pressable>
  )

  return (
    <KeyboardSheet visible={visible} title="Check accuracy" onClose={onClose} footer={footer}>
      <Text style={styles.intro}>
        Measure something you already know the size of. The app compares its reading with the real size, so you know how
        far to trust it.
      </Text>

      <Text style={sheetStyles.label}>Pick an object</Text>
      <View style={styles.list}>
        {REFERENCES.map((reference) => (
          <ReferenceRow key={reference.id} reference={reference} unit={unit} onPick={onStart} />
        ))}
      </View>

      <Text style={sheetStyles.label}>Or a length you measured with a tape</Text>
      <View style={sheetStyles.row}>
        <TextInput
          style={sheetStyles.inputFlex}
          value={custom}
          onChangeText={setCustom}
          placeholder={unit === 'metric' ? 'Real length in cm, e.g. 80' : 'Real length in inches, e.g. 32'}
          placeholderTextColor="#999"
          keyboardType="decimal-pad"
          returnKeyType="go"
          onSubmitEditing={startCustom}
        />
        <Pressable
          style={customMeters === null ? sheetStyles.secondaryDisabled : sheetStyles.secondary}
          onPress={startCustom}
          disabled={customMeters === null}
        >
          <Text style={sheetStyles.secondaryText}>Start</Text>
        </Pressable>
      </View>

      {summary && (
        <>
          <Text style={sheetStyles.label}>Your checks so far</Text>
          <View style={styles.summary}>
            <Text style={sheetStyles.body}>
              {summary.count} {summary.count === 1 ? 'check' : 'checks'}, off by{' '}
              <Text style={styles.strong}>{(summary.meanAbsErrorMeters * 100).toFixed(1)} cm</Text> on average (
              {summary.meanAbsPercent.toFixed(1)}%).
            </Text>
            <Text style={sheetStyles.body}>
              Inside the ± estimate {summary.insideEstimate} of {summary.count} times.
            </Text>
            {summary.count >= MIN_CHECKS_FOR_BIAS && Math.abs(summary.meanBiasPercent) >= BIAS_WORTH_MENTIONING_PERCENT && (
              <Text style={sheetStyles.body}>
                This phone tends to read {Math.abs(summary.meanBiasPercent).toFixed(1)}%{' '}
                {summary.meanBiasPercent > 0 ? 'long' : 'short'}.
              </Text>
            )}
            <Pressable onPress={onClear} hitSlop={8} style={styles.clear}>
              <Text style={styles.clearText}>Clear checks</Text>
            </Pressable>
          </View>
        </>
      )}
    </KeyboardSheet>
  )
}

const styles = StyleSheet.create({
  close: { ...sheetStyles.secondary, flex: 1 },
  intro: { fontSize: 15, lineHeight: 21, color: '#333', marginTop: 8 },
  list: { gap: 8 },
  summary: { gap: 4, padding: 16, borderRadius: 12, backgroundColor: '#f4f4f4' },
  strong: { fontWeight: '700', color: '#111' },
  clear: { alignSelf: 'flex-start', marginTop: 8 },
  clearText: { fontSize: 15, fontWeight: '600', color: '#B3261E' },
})
