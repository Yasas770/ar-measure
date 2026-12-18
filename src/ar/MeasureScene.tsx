import { useCallback, useRef, useState } from 'react'
import {
  ViroARScene,
  ViroAmbientLight,
  ViroMaterials,
  ViroPolyline,
  ViroSphere,
  ViroText,
  ViroARTrackingReasonConstants,
  ViroTrackingStateConstants,
  type ViroTrackingReason,
  type ViroTrackingState,
  type ViroARHitTestResult,
  type ViroCameraARHitTest,
} from '@reactvision/react-viro'
import type { Point3, TrackingIssue } from '../types'
import { useMeasureScene } from './MeasureSceneContext'
import { distanceBetween, midpoint } from '../utils/geometry'
import { formatLength } from '../utils/formatLength'

// Real planes are steadier than estimated ones, which beat raw feature points.
const HIT_PRIORITY: ViroARHitTestResult['type'][] = [
  'ExistingPlaneUsingExtent',
  'ExistingPlane',
  'DepthPoint',
  'EstimatedHorizontalPlane',
  'FeaturePoint',
]

// Re-rendering the scene every camera frame is wasteful; ignore sub-3mm jitter.
const MIN_RETICLE_MOVE_M = 0.003

const pickBestHit = (results: ViroARHitTestResult[]): Point3 | null => {
  for (const type of HIT_PRIORITY) {
    const hit = results.find((r) => r.type === type)
    if (hit) return hit.transform.position
  }
  return null
}

const trackingIssueFor = (state: ViroTrackingState, reason: ViroTrackingReason): TrackingIssue => {
  if (state === ViroTrackingStateConstants.TRACKING_NORMAL) return null
  switch (reason) {
    case ViroARTrackingReasonConstants.TRACKING_REASON_EXCESSIVE_MOTION:
      return 'tooFast'
    case ViroARTrackingReasonConstants.TRACKING_REASON_INSUFFICIENT_LIGHT:
      return 'tooDark'
    case ViroARTrackingReasonConstants.TRACKING_REASON_INSUFFICIENT_FEATURES:
      return 'noTexture'
    default:
      return 'starting'
  }
}

ViroMaterials.createMaterials({
  point: { diffuseColor: '#FFD60A', lightingModel: 'Constant' },
  line: { diffuseColor: '#FFD60A', lightingModel: 'Constant' },
  reticle: { diffuseColor: '#FFFFFFCC', lightingModel: 'Constant' },
})

const LABEL_STYLE = { fontSize: 24, color: '#FFFFFF', textAlign: 'center' } as const
const LABEL_SCALE: Point3 = [0.12, 0.12, 0.12]
const RETICLE_MATERIALS = ['reticle']
const POINT_MATERIALS = ['point']
const LINE_MATERIALS = ['line']
const BILLBOARD: ['billboard'] = ['billboard']
const LABEL_LIFT: Point3 = [0, 0.04, 0]

const lift = (p: Point3): Point3 => [p[0] + LABEL_LIFT[0], p[1] + LABEL_LIFT[1], p[2] + LABEL_LIFT[2]]

export const MeasureScene = () => {
  const { points, unit, reticleRef, onSurfaceChange, onTrackingChange } = useMeasureScene()
  const [reticle, setReticle] = useState<Point3 | null>(null)
  const surfaceFoundRef = useRef(false)

  const handleCameraHitTest = useCallback(
    (event: ViroCameraARHitTest) => {
      const hit = pickBestHit(event.hitTestResults)
      reticleRef.current = hit

      const found = hit !== null
      if (found !== surfaceFoundRef.current) {
        surfaceFoundRef.current = found
        onSurfaceChange(found)
      }

      setReticle((prev) => {
        if (prev === null || hit === null) return hit
        return distanceBetween(prev, hit) < MIN_RETICLE_MOVE_M ? prev : hit
      })
    },
    [reticleRef, onSurfaceChange],
  )

  const handleTrackingUpdated = useCallback(
    (state: ViroTrackingState, reason: ViroTrackingReason): void => onTrackingChange(trackingIssueFor(state, reason)),
    [onTrackingChange],
  )

  const [start, end] = points
  const previewEnd = end ?? (start && reticle ? reticle : undefined)
  const linePoints = start && previewEnd ? [start, previewEnd] : null

  return (
    <ViroARScene onCameraARHitTest={handleCameraHitTest} onTrackingUpdated={handleTrackingUpdated}>
      <ViroAmbientLight color="#FFFFFF" />

      {reticle && !end && <ViroSphere position={reticle} radius={0.006} materials={RETICLE_MATERIALS} />}

      {points.map((p, i) => (
        <ViroSphere key={i} position={p} radius={0.008} materials={POINT_MATERIALS} />
      ))}

      {linePoints && start && previewEnd && (
        <>
          <ViroPolyline points={linePoints} thickness={0.004} materials={LINE_MATERIALS} />
          <ViroText
            text={formatLength(distanceBetween(start, previewEnd), unit)}
            position={lift(midpoint(start, previewEnd))}
            scale={LABEL_SCALE}
            style={LABEL_STYLE}
            transformBehaviors={BILLBOARD}
          />
        </>
      )}
    </ViroARScene>
  )
}
