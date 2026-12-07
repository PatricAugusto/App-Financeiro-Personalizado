import { Modal, StyleSheet, View } from 'react-native';
import { Button, Text, XStack, YStack } from 'tamagui';
import type { Transaction } from '../financeDatabase';
import { COLORS } from '../theme';

export function DeleteConfirmationModal({
  transaction,
  deleting,
  error,
  onCancel,
  onConfirm,
}: {
  transaction: Transaction | null;
  deleting: boolean;
  error: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <Modal
      animationType="fade"
      onRequestClose={() => {
        if (!deleting) {
          onCancel();
        }
      }}
      transparent
      visible={transaction !== null}
    >
      <View style={styles.backdrop}>
        <YStack
          backgroundColor={COLORS.surface}
          borderColor={COLORS.line}
          borderWidth={1}
          gap={14}
          p={20}
          rounded={20}
          style={styles.card}
        >
          <Text color={COLORS.pink} fontSize={12} fontWeight="900" letterSpacing={1}>
            EXCLUIR LANÇAMENTO?
          </Text>
          <Text color={COLORS.white} fontSize={15} fontWeight="700">
            {transaction?.title}
          </Text>
          <Text color={COLORS.muted} fontSize={13}>
            Essa ação não pode ser desfeita.
          </Text>
          {error ? <Text color={COLORS.pink} fontSize={12}>{error}</Text> : null}
          <XStack gap={10} style={{ flexDirection: 'row' }}>
            <Button
              backgroundColor={COLORS.line}
              color={COLORS.white}
              disabled={deleting}
              flex={1}
              fontSize={11}
              fontWeight="900"
              h={44}
              onPress={onCancel}
              rounded={12}
            >
              CANCELAR
            </Button>
            <Button
              backgroundColor={COLORS.pink}
              color={COLORS.white}
              disabled={deleting}
              flex={1}
              fontSize={11}
              fontWeight="900"
              h={44}
              onPress={onConfirm}
              opacity={deleting ? 0.7 : 1}
              rounded={12}
            >
              {deleting ? 'EXCLUINDO...' : 'EXCLUIR'}
            </Button>
          </XStack>
        </YStack>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    backgroundColor: 'rgba(20,32,28,0.88)',
  },
  card: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
});
