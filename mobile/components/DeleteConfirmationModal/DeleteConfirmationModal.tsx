import { Modal, View } from 'react-native';
import type { Transaction } from '../../financeDatabase';
import { HEX } from '../../theme';
import { Btn } from '../Btn/Btn';
import { Txt } from '../Txt/Txt';
import { styles } from './DeleteConfirmationModal.styles';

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
        <View style={styles.card}>
          <Txt color={HEX.alert} size={14} weight="bold">Excluir lançamento?</Txt>
          <Txt size={14} weight="medium">{transaction?.title}</Txt>
          <Txt color={HEX.ash} size={12}>Essa ação não pode ser desfeita.</Txt>
          {error ? <Txt color={HEX.alert} size={12}>{error}</Txt> : null}
          <View style={styles.actions}>
            <Btn disabled={deleting} label="Cancelar" onPress={onCancel} style={styles.flex} />
            <Btn
              disabled={deleting}
              label={deleting ? 'Excluindo...' : 'Excluir'}
              onPress={onConfirm}
              selected
              style={styles.flex}
              variant="danger"
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

