import { useCallback, useMemo, useRef, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { ViroARSceneNavigator } from '@reactvision/react-viro'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { MeasureScene } from '../ar/MeasureScene'
import { MeasureSceneContext, type MeasureSceneState } from '../ar/MeasureSceneContext'
import type { LengthUnit, Point3, Room, TrackingIssue } from '../types'
import { distanceBetween } from '../utils/geometry'
import { formatLength } from '../utils/formatLength'
import { SaveSheet } from './SaveSheet'

interface MeasureScreenProps {
  unit: LengthUnit
  rooms: Room[]
  onToggleUnit: () => void
  onAddRoom: (name: string) => string
  onSaveMeasurement: (roomId: string, label: string, meters: number) => void
}

const INITIAL_SCENE = { scene: MeasureScene }

const TRACKING_HINTS: Record<NonNullable<TrackingIssue>, string> = {
  starting: 'Point at the floor or a table',
  tooFast: 'Too fast. Hold steady for a second',
  tooDark: 'Too dark. Turn on a light',
  noTexture: 'Point at a surface with some pattern or texture',
}

const hintFor = (issue: TrackingIssue, surfaceFound: boolean, pointCount: number): string => {
  if (issue) return TRACKING_HINTS[issue]
  if (!surfaceFound) return 'Sweep the phone a little across the surface'
  if (pointCount === 0) return 'Aim the dot at the start point, then tap +'
  return 'Aim at the end point, then tap +'
}

export const MeasureScreen = ({
  unit,
  rooms,
  onToggleUnit,
  onAddRoom,
  onSaveMeasurement,
}: MeasureScreenProps) => {
  const [points, setPoints] = useState<Point3[]>([])
  const [surfaceFound, setSurfaceFound] = useState(false)
  const [trackingIssue, setTrackingIssue] = useState<TrackingIssue>('starting')
  const [saving, setSaving] = useState(false)
  const reticleRef = useRef<Point3 | null>(null)
  const { top } = useSafeAreaInsets()
  const topBarStyle = useMemo(() => [styles.topBar, { top: top + 12 }], [top])

  const sceneState = useMemo<MeasureSceneState>(
    () => ({ points, unit, reticleRef, onSurfaceChange: setSurfaceFound, onTrackingChange: setTrackingIssue }),
    [points, unit],
  )

  const meters = points.length === 2 ? distanceBetween(points[0], points[1]) : null

  const addPoint = useCallback((): void => {
    const hit = reticleRef.current
    if (!hit) return
    setPoints((prev) => (prev.length >= 2 ? prev : [...prev, hit]))
  }, [])

  const undo = useCallback((): void => setPoints((prev) => prev.slice(0, -1)), [])
  const openSave = useCallback((): void => setSaving(true), [])
  const closeSave = useCallback((): void => setSaving(false), [])

  const handleSave = useCallback(
    (roomId: string, label: string): void => {
      if (meters === null) return
      onSaveMeasurement(roomId, label, meters)
      setSaving(false)
      setPoints([])
    },
    [meters, onSaveMeasurement],
  )

  const canAdd = surfaceFound && points.length < 2

  return (
    <View style={styles.root}>
      <MeasureSceneContext.Provider value={sceneState}>
        <ViroARSceneNavigator
          style={styles.root}
          autofocus
          initialScene={INITIAL_SCENE}
          depthEnabled
          hdrEnabled={false}
          pbrEnabled={false}
          bloomEnabled={false}
          shadowsEnabled={false}
        />
      </MeasureSceneContext.Provider>

      <View style={topBarStyle} pointerEvents="box-none">
        <Text style={styles.hint}>{meters === null ? hintFor(trackingIssue, surfaceFound, points.length) : 'Measured'}</Text>
        <Pressable style={styles.unitButton} onPress={onToggleUnit} accessibilityLabel="Switch units">
          <Text style={styles.unitText}>{unit === 'metric' ? 'm' : 'ft'}</Text>
        </Pressable>
      </View>

      {meters === null && (
        <View style={styles.crosshair} pointerEvents="none">
          <View style={canAdd ? CROSSHAIR_READY : styles.crosshairDot} />
        </View>
      )}

      {meters !== null && (
        <View style={styles.result} pointerEvents="none">
          <Text style={styles.resultText}>{formatLength(meters, unit)}</Text>
        </View>
      )}

      <View style={styles.bottomBar}>
        <Pressable
          style={[styles.sideButton, points.length === 0 && styles.disabled]}
          onPress={undo}
          disabled={points.length === 0}
        >
          <Text style={styles.sideText}>Undo</Text>
        </Pressable>

        <Pressable
          style={[styles.addButton, !canAdd && styles.disabled]}
          onPress={addPoint}
          disabled={!canAdd}
          accessibilityLabel="Add point"
        >
          <Text style={styles.addText}>+</Text>
        </Pressable>

        <Pressable
          style={[styles.sideButton, meters === null && styles.disabled]}
          onPress={openSave}
          disabled={meters === null}
        >
          <Text style={styles.sideText}>Save</Text>
        </Pressable>
      </View>

      {meters !== null && (
        <SaveSheet
          visible={saving}
          lengthText={formatLength(meters, unit)}
          rooms={rooms}
          onAddRoom={onAddRoom}
          onCancel={closeSave}
          onSave={handleSave}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  topBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  hint: {
    flex: 1,
    color: '#fff',
    fontSize: 15,
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    overflow: 'hidden',
  },
  unitButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  unitText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  crosshair: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  crosshairDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#fff',
  },
  result: {
    position: 'absolute',
    top: 120,
    alignSelf: 'center',
    backgroundColor: '#FFD60A',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 24,
  },
  resultText: { fontSize: 28, fontWeight: '700', color: '#111' },
  bottomBar: {
    position: 'absolute',
    bottom: 32,
    left: 24,
    right: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sideButton: {
    minWidth: 80,
    paddingVertical: 12,
    borderRadius: 24,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
  },
  sideText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  addButton: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addText: { fontSize: 40, lineHeight: 44, color: '#111' },
  crosshairReady: { borderColor: '#FFD60A', borderWidth: 3 },
  disabled: { opacity: 0.4 },
})

const CROSSHAIR_READY = [styles.crosshairDot, styles.crosshairReady]
