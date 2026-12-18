import type { ReactNode } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useArReady, type ArStatus } from '../hooks/useArReady'

interface ArGateProps {
  children: ReactNode
}

const MESSAGES: Record<Exclude<ArStatus, 'ready'>, string> = {
  checking: 'Starting the camera…',
  unsupported: 'This phone does not support ARCore, so it cannot measure in AR.',
  noCamera: 'AR Measure needs the camera to see surfaces. Allow camera access to continue.',
  error: 'Something went wrong while starting AR.',
}

export const ArGate = ({ children }: ArGateProps) => {
  const { status, retry } = useArReady()
  if (status === 'ready') return <>{children}</>

  const canRetry = status === 'noCamera' || status === 'error'
  return (
    <View style={styles.root}>
      <Text style={styles.text}>{MESSAGES[status]}</Text>
      {canRetry && (
        <Pressable style={styles.button} onPress={retry}>
          <Text style={styles.buttonText}>Try again</Text>
        </Pressable>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, backgroundColor: '#111' },
  text: { color: '#fff', fontSize: 17, textAlign: 'center', lineHeight: 24 },
  button: { marginTop: 20, backgroundColor: '#fff', paddingHorizontal: 22, paddingVertical: 12, borderRadius: 10 },
  buttonText: { color: '#111', fontSize: 16, fontWeight: '600' },
})
