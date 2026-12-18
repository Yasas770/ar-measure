import { useCallback, useEffect, useState } from 'react'
import { isARSupportedOnDevice, requestRequiredPermissions } from '@reactvision/react-viro'

export type ArStatus = 'checking' | 'ready' | 'unsupported' | 'noCamera' | 'error'

export interface UseArReadyResult {
  status: ArStatus
  retry: () => void
}

export const useArReady = (): UseArReadyResult => {
  const [status, setStatus] = useState<ArStatus>('checking')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    const check = async (): Promise<ArStatus> => {
      const { isARSupported } = await isARSupportedOnDevice()
      if (!isARSupported) return 'unsupported'
      const { camera } = await requestRequiredPermissions(['camera'])
      return camera ? 'ready' : 'noCamera'
    }
    check()
      .then((next) => !cancelled && setStatus(next))
      .catch(() => !cancelled && setStatus('error'))
    return () => {
      cancelled = true
    }
  }, [attempt])

  const retry = useCallback((): void => {
    setStatus('checking')
    setAttempt((n) => n + 1)
  }, [])

  return { status, retry }
}
