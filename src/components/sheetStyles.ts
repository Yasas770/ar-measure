import { StyleSheet } from 'react-native'

const input = {
  borderWidth: 1,
  borderColor: '#ddd',
  borderRadius: 12,
  paddingHorizontal: 12,
  paddingVertical: 12,
  fontSize: 16,
  color: '#111',
}

const primary = {
  flex: 1,
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: '#111',
  paddingHorizontal: 20,
  paddingVertical: 14,
  borderRadius: 12,
} as const

const secondary = {
  justifyContent: 'center',
  alignItems: 'center',
  paddingHorizontal: 18,
  paddingVertical: 14,
  borderRadius: 12,
  backgroundColor: '#f0f0f0',
} as const

export const sheetStyles = StyleSheet.create({
  label: { fontSize: 13, fontWeight: '600', color: '#555', marginTop: 16, marginBottom: 8 },
  body: { fontSize: 15, lineHeight: 21, color: '#333' },
  input,
  inputFlex: { ...input, flex: 1 },
  row: { flexDirection: 'row', gap: 8 },
  primary,
  primaryDisabled: { ...primary, opacity: 0.4 },
  primaryText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  secondary,
  secondaryDisabled: { ...secondary, opacity: 0.4 },
  secondaryText: { color: '#111', fontSize: 16, fontWeight: '600' },
})
