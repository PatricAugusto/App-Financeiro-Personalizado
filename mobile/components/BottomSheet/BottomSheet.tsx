import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  View,
} from 'react-native';
import { HEX } from '../../theme';
import { Btn } from '../Btn/Btn';
import { Icon } from '../Icon/Icon';
import { Txt } from '../Txt/Txt';
import { styles } from './BottomSheet.styles';

export function BottomSheet({
  visible,
  title,
  busy,
  onClose,
  children,
}: {
  visible: boolean;
  title: string;
  busy: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <Modal animationType="slide" onRequestClose={onClose} transparent visible={visible}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}
      >
        <Pressable
          accessibilityLabel="Fechar"
          accessibilityRole="button"
          onPress={onClose}
          style={styles.outside}
        />
        <View style={styles.sheet}>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <View style={styles.header}>
              <Txt size={18} weight="bold" style={styles.title}>{title}</Txt>
              <Btn
                accessibilityLabel="Fechar"
                disabled={busy}
                icon={<Icon color={HEX.bone} name="close" size={18} />}
                onPress={onClose}
                style={styles.close}
              />
            </View>
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
