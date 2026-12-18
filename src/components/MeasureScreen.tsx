import { useCallback, useMemo, useRef, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { ViroARSceneNavigator } from '@reactvision/react-viro'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { MeasureScene } from '../ar/MeasureScene'
import { MeasureSceneContext, type MeasureSceneState } from '../ar/MeasureSceneContext'
import { useAccuracyChecks } from '../hooks/useAccuracyChecks'
import { useMeasureSession, type CaptureProblem } from '../hooks/useMeasureSession'
import type { HitSample, LengthUnit, Reference, Room, TrackingIssue } from '../types'
import { summarizeChecks } from '../utils/checkSummary'
import { distanceBetween } from '../utils/geometry'
import { formatError, formatExact, formatLength } from '../utils/formatLength'
import { lengthError, steadyPoint } from '../utils/steadyPoint'
import { CheckResult } from './CheckResult'
import { CheckSheet } from './CheckSheet'
import { SaveSheet } from './SaveSheet'

interface MeasureScreenProps {
  unit: LengthUnit
  rooms: Room[]
  onToggleUnit: () => void
  onAddRoom: (name: string) => string
  onSaveMeasurement: (roomId: string, label: string, meters: number, errorMeters: number) => void
}

const INITIAL_SCENE = { scene: MeasureScene }

const TRACKING_HINTS: Record<NonNullable<TrackingIssue>, string> = {
  starting: 'Point at the floor or a table',
  tooFast: 'Too fast. Hold steady for a second',
  tooDark: 'Too dark. Turn on a light',
  noTexture: 'Point at a surface with some pattern or texture',
}

const PROBLEM_HINTS: Record<CaptureProblem, string> = {
  moving: 'Hold the dot still on the point for a moment, then tap +',
  noSurface: 'Lost the surface. Aim the dot at it again, then tap +',
}

interface HintInput {
  issue: TrackingIssue
  problem: CaptureProblem | null
  surfaceFound: boolean
  pointCount: number
  check: Reference | null
}

const hintFor = ({ issue, problem, surfaceFound, pointCount, check }: HintInput): string => {
  if (pointCount === 2) return check ? 'Check complete' : 'Measured'
  if (problem) return PROBLEM_HINTS[problem]
  if (issue) return TRACKING_HINTS[issue]
  if (!surfaceFound) return 'Sweep the phone a little across the surface'
  if (check) return pointCount === 0 ? `Aim at one end of the ${check.edge}, then tap +` : `Now the other end of the ${check.edge}, then tap +`
  if (pointCount === 0) return 'Aim the dot at the start point, then tap +'
  return 'Aim at the end point, then tap +'
}

const RESULT_CARD_BOTTOM = 24

export const MeasureScreen = ({ unit, rooms, onToggleUnit, onAddRoom, onSaveMeasurement }: MeasureScreenProps) => {
  const { points, problem, check, addPoint, fail, undo, reset, startCheck, endCheck } = useMeasureSession()
  const { checks, addCheck, clearChecks } = useAccuracyChecks()
  const [surfaceFound, setSurfaceFound] = useState(false)
  const [trackingIssue, setTrackingIssue] = useState<TrackingIssue>('starting')
  const [saving, setSaving] = useState(false)
  const [checkSheetOpen, setCheckSheetOpen] = useState(false)
  const samplesRef = useRef<HitSample[]>([])
  const { top } = useSafeAreaInsets()
  const topBarStyle = useMemo(() => [styles.topBar, { top: top + 12 }], [top])
  const bannerStyle = useMemo(() => [styles.banner, { top: top + 68 }], [top])

  const positions = useMemo(() => points.map((p) => p.position), [points])
  const sceneState = useMemo<MeasureSceneState>(
    () => ({ points: positions, unit, samplesRef, onSurfaceChange: setSurfaceFound, onTrackingChange: setTrackingIssue }),
    [positions, unit],
  )

  const meters = points.length === 2 ? distanceBetween(points[0].position, points[1].position) : null
  const errorMeters = meters !== null ? lengthError(points[0], points[1], meters) : null
  const summary = useMemo(() => summarizeChecks(checks), [checks])

  const handleAdd = useCallback((): void => {
    const result = steadyPoint(samplesRef.current, Date.now())
    if ('problem' in result) {
      fail(result.problem)
      return
    }
    if (check && points.length === 1) {
      const measured = distanceBetween(points[0].position, result.point.position)
      addCheck({
        reference: `${check.name}, ${check.edge}`,
        trueMeters: check.meters,
        measuredMeters: measured,
        errorMeters: lengthError(points[0], result.point, measured),
      })
    }
    addPoint(result.point)
  }, [check, points, fail, addPoint, addCheck])

  const openSave = useCallback((): void => setSaving(true), [])
  const closeSave = useCallback((): void => setSaving(false), [])
  const openCheckSheet = useCallback((): void => setCheckSheetOpen(true), [])
  const closeCheckSheet = useCallback((): void => setCheckSheetOpen(false), [])

  const beginCheck = useCallback(
    (reference: Reference): void => {
      setCheckSheetOpen(false)
      startCheck(reference)
    },
    [startCheck],
  )

  const handleSave = useCallback(
    (roomId: string, label: string): void => {
      if (meters === null || errorMeters === null) return
      onSaveMeasurement(roomId, label, meters, errorMeters)
      setSaving(false)
      reset()
    },
    [meters, errorMeters, onSaveMeasurement, reset],
  )

  const canAdd = surfaceFound && points.length < 2
  const hint = hintFor({ issue: trackingIssue, problem, surfaceFound, pointCount: points.length, check })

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
        <Text style={problem ? styles.hintProblem : styles.hint}>{hint}</Text>
        {!check && (
          <Pressable style={styles.pill} onPress={openCheckSheet} accessibilityLabel="Check accuracy">
            <Text style={styles.pillText}>Check</Text>
          </Pressable>
        )}
        <Pressable style={styles.unitButton} onPress={onToggleUnit} accessibilityLabel="Switch units">
          <Text style={styles.pillText}>{unit === 'metric' ? 'm' : 'ft'}</Text>
        </Pressable>
      </View>

      {check && meters === null && (
        <View style={bannerStyle}>
          <Text style={styles.bannerText} numberOfLines={1}>
            Checking {formatExact(check.meters, unit)} · {check.name}, {check.edge}
          </Text>
          <Pressable onPress={endCheck} hitSlop={8}>
            <Text style={styles.bannerAction}>Cancel</Text>
          </Pressable>
        </View>
      )}

      {meters === null && (
        <View style={styles.crosshair} pointerEvents="none">
          <View style={canAdd ? CROSSHAIR_READY : styles.crosshairDot} />
        </View>
      )}

      {meters !== null && errorMeters !== null && !check && (
        <View style={styles.result} pointerEvents="none">
          <Text style={styles.resultText}>{formatLength(meters, unit)}</Text>
          <Text style={styles.resultError}>{formatError(errorMeters, unit)}</Text>
        </View>
      )}

      {check && meters !== null && errorMeters !== null ? (
        <CheckResult
          reference={check}
          measuredMeters={meters}
          errorMeters={errorMeters}
          unit={unit}
          bottom={RESULT_CARD_BOTTOM}
          onAgain={reset}
          onDone={endCheck}
        />
      ) : (
        <View style={styles.bottomBar}>
          <Pressable
            style={points.length === 0 ? SIDE_DISABLED : styles.sideButton}
            onPress={undo}
            disabled={points.length === 0}
          >
            <Text style={styles.sideText}>Undo</Text>
          </Pressable>

          <Pressable
            style={canAdd ? styles.addButton : ADD_DISABLED}
            onPress={handleAdd}
            disabled={!canAdd}
            accessibilityLabel="Add point"
          >
            <Text style={styles.addText}>+</Text>
          </Pressable>

          {check ? (
            <View style={styles.sideSpacer} />
          ) : (
            <Pressable style={meters === null ? SIDE_DISABLED : styles.sideButton} onPress={openSave} disabled={meters === null}>
              <Text style={styles.sideText}>Save</Text>
            </Pressable>
          )}
        </View>
      )}

      {meters !== null && !check && (
        <SaveSheet
          visible={saving}
          lengthText={formatLength(meters, unit)}
          rooms={rooms}
          onAddRoom={onAddRoom}
          onCancel={closeSave}
          onSave={handleSave}
        />
      )}

      <CheckSheet
        visible={checkSheetOpen}
        unit={unit}
        summary={summary}
        onStart={beginCheck}
        onClear={clearChecks}
        onClose={closeCheckSheet}
      />
    </View>
  )
}

const hintBase = {
  flex: 1,
  color: '#fff',
  fontSize: 15,
  paddingVertical: 10,
  paddingHorizontal: 14,
  borderRadius: 12,
  overflow: 'hidden',
} as const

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
  hint: { ...hintBase, backgroundColor: 'rgba(0,0,0,0.55)' },
  hintProblem: { ...hintBase, backgroundColor: 'rgba(179,38,30,0.85)' },
  pill: {
    height: 44,
    paddingHorizontal: 14,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  banner: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFD60A',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  bannerText: { flex: 1, fontSize: 15, fontWeight: '600', color: '#111' },
  bannerAction: { fontSize: 15, fontWeight: '700', color: '#111', textDecorationLine: 'underline' },
  unitButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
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
    alignItems: 'center',
  },
  resultText: { fontSize: 28, fontWeight: '700', color: '#111', fontVariant: ['tabular-nums'] },
  resultError: { fontSize: 14, fontWeight: '600', color: '#333', fontVariant: ['tabular-nums'] },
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
  sideSpacer: { minWidth: 80 },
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
const SIDE_DISABLED = [styles.sideButton, styles.disabled]
const ADD_DISABLED = [styles.addButton, styles.disabled]
