import { useCallback, useMemo } from 'react'
import type { ReactNode } from 'react'
import { Keyboard, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useKeyboardHeight } from '../hooks/useKeyboardHeight'

interface KeyboardSheetProps {
  visible: boolean
  title: string
  onClose: () => void
  children: ReactNode
  footer: ReactNode
}

const SHEET_GAP = 16

export const KeyboardSheet = ({ visible, title, onClose, children, footer }: KeyboardSheetProps) => {
  const keyboardHeight = useKeyboardHeight()
  const { top, bottom } = useSafeAreaInsets()
  const { height: windowHeight } = useWindowDimensions()

  const keyboardOpen = keyboardHeight > 0
  // React Native on Android reports the keyboard height minus the navigation bar, which this full-screen modal draws under.
  const lift = keyboardOpen && Platform.OS === 'android' ? keyboardHeight + bottom : keyboardHeight

  const sheetStyle = useMemo(
    () => [
      styles.sheet,
      {
        marginBottom: lift,
        paddingBottom: (keyboardOpen ? 0 : bottom) + SHEET_GAP,
        maxHeight: windowHeight - lift - top - SHEET_GAP,
      },
    ],
    [lift, keyboardOpen, bottom, top, windowHeight],
  )

  const pressBackdrop = useCallback((): void => {
    if (keyboardOpen) Keyboard.dismiss()
    else onClose()
  }, [keyboardOpen, onClose])

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={pressBackdrop} accessibilityLabel="Close" />
        <View style={sheetStyle}>
          <View style={styles.handle} />
          <Text style={styles.title}>{title}</Text>
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.body}
            keyboardShouldPersistTaps="handled"
            bounces={false}
          >
            {children}
          </ScrollView>
          <View style={styles.footer}>{footer}</View>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingTop: 8,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: '#ddd', marginBottom: 12 },
  title: { fontSize: 22, fontWeight: '700', color: '#111' },
  scroll: { flexGrow: 0, flexShrink: 1 },
  body: { paddingBottom: 4 },
  footer: { flexDirection: 'row', gap: 12, paddingTop: 16 },
})
