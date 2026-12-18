import { Pressable, StyleSheet, Text, View } from 'react-native'
import type { FallbackProps } from 'react-error-boundary'

export const ErrorScreen = ({ resetErrorBoundary }: FallbackProps) => (
  <View style={styles.root}>
    <Text style={styles.text}>Something went wrong.</Text>
    <Pressable style={styles.button} onPress={resetErrorBoundary}>
      <Text style={styles.buttonText}>Try again</Text>
    </Pressable>
  </View>
)

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  text: { fontSize: 17, color: '#111' },
  button: { marginTop: 20, backgroundColor: '#111', paddingHorizontal: 22, paddingVertical: 12, borderRadius: 10 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
})
