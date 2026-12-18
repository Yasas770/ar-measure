import { useMemo } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

export type Tab = 'measure' | 'rooms'

interface TabBarProps {
  tab: Tab
  onChange: (tab: Tab) => void
}

const TABS: { key: Tab; label: string }[] = [
  { key: 'measure', label: 'Measure' },
  { key: 'rooms', label: 'Rooms' },
]

export const TabBar = ({ tab, onChange }: TabBarProps) => {
  const { bottom } = useSafeAreaInsets()
  const barStyle = useMemo(() => [styles.bar, { paddingBottom: bottom }], [bottom])

  return (
    <View style={barStyle}>
      {TABS.map(({ key, label }) => (
        <Pressable key={key} style={styles.tab} onPress={() => onChange(key)}>
          <Text style={[styles.text, key === tab && styles.active]}>{label}</Text>
        </Pressable>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#ddd',
  },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 14 },
  text: { fontSize: 15, color: '#888', fontWeight: '600' },
  active: { color: '#111' },
})
