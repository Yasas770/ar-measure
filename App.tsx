import { useCallback, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { StatusBar } from 'expo-status-bar'
import { ErrorBoundary } from 'react-error-boundary'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { ArGate } from './src/components/ArGate'
import { ErrorScreen } from './src/components/ErrorScreen'
import { MeasureScreen } from './src/components/MeasureScreen'
import { RoomsScreen } from './src/components/RoomsScreen'
import { TabBar, type Tab } from './src/components/TabBar'
import { useRooms } from './src/hooks/useRooms'
import type { LengthUnit } from './src/types'

const App = () => {
  const [tab, setTab] = useState<Tab>('measure')
  const [unit, setUnit] = useState<LengthUnit>('metric')
  const { rooms, loading, error, addRoom, deleteRoom, addMeasurement, deleteMeasurement } = useRooms()

  const toggleUnit = useCallback((): void => setUnit((u) => (u === 'metric' ? 'imperial' : 'metric')), [])

  return (
    <SafeAreaProvider>
      <ErrorBoundary FallbackComponent={ErrorScreen}>
        <View style={styles.root}>
          <StatusBar style={tab === 'measure' ? 'light' : 'dark'} />
          <View style={styles.content}>
            {tab === 'measure' ? (
              <ArGate>
                <MeasureScreen
                  unit={unit}
                  rooms={rooms}
                  onToggleUnit={toggleUnit}
                  onAddRoom={addRoom}
                  onSaveMeasurement={addMeasurement}
                />
              </ArGate>
            ) : (
              <RoomsScreen
                rooms={rooms}
                unit={unit}
                loading={loading}
                error={error}
                onDeleteRoom={deleteRoom}
                onDeleteMeasurement={deleteMeasurement}
              />
            )}
          </View>
          <TabBar tab={tab} onChange={setTab} />
        </View>
      </ErrorBoundary>
    </SafeAreaProvider>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#111' },
  content: { flex: 1 },
})

export default App
