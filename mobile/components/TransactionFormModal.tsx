import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import type { Category, NewTransaction, Transaction, TransactionKind } from '../financeDatabase';
import { dateInputValue, storedDateInputValue } from '../financeDate';
import { parseAmount } from '../financeFormat';
import { HEX, resolveCategoryColor } from '../theme';
import { CategoryIcon } from './CategoryIcon';
import { DatePickerField } from './DatePickerField';
import { Btn, Field, FieldLabel, Txt } from './ui';

export function TransactionFormModal({
  visible,
  categories,
  transaction,
  onClose,
  onSubmit,
  onSaved,
}: {
  visible: boolean;
  categories: Category[];
  transaction: Transaction | null;
  onClose: () => void;
  onSubmit: (transaction: NewTransaction, id?: number) => Promise<void>;
  onSaved: () => void;
}) {
  const [title, setTitle] = useState(transaction?.title ?? '');
  const [amount, setAmount] = useState(
    transaction
      ? (transaction.amountCents / 100).toFixed(2).replace('.', ',')
      : '',
  );
  const [kind, setKind] = useState<TransactionKind>(transaction?.kind ?? 'expense');
  const [category, setCategory] = useState(
    transaction?.category ?? categories.find((item) => !item.archived)?.name ?? '',
  );
  const [date, setDate] = useState(
    transaction
      ? storedDateInputValue(transaction.createdAt)
      : dateInputValue(new Date()),
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function closeForm() {
    if (!saving) {
      setError('');
      onClose();
    }
  }

  async function saveTransaction() {
    const trimmedTitle = title.trim();
    const amountCents = parseAmount(amount);

    if (!trimmedTitle || amountCents === null) {
      setError('Informe a descrição e um valor maior que zero.');
      return;
    }
    if (trimmedTitle.length > 80) {
      setError('A descrição deve ter no máximo 80 caracteres.');
      return;
    }
    if (!category) {
      setError('Selecione uma categoria.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await onSubmit({
        title: trimmedTitle,
        amountCents,
        kind,
        category,
        date,
      }, transaction?.id);
      onClose();
      onSaved();
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : 'Não foi possível salvar o registro.',
      );
    } finally {
      setSaving(false);
    }
  }

  const availableCategories = categories.filter(
    (item) => !item.archived || item.name === transaction?.category,
  );
  return (
    <Modal
      animationType="slide"
      onRequestClose={closeForm}
      transparent
      visible={visible}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Fechar formulário"
          onPress={closeForm}
          style={styles.backdropPressable}
        />
        <View style={styles.form}>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <View style={styles.header}>
              <Txt size={20} weight="bold" style={styles.flex}>
                {transaction ? 'Editar lançamento' : 'Novo lançamento'}
              </Txt>
              <Btn
                accessibilityLabel="Fechar"
                disabled={saving}
                label="×"
                onPress={closeForm}
                style={styles.close}
              />
            </View>

            <View style={styles.row}>
              <Btn
                label="Despesa"
                onPress={() => setKind('expense')}
                selected={kind === 'expense'}
                style={styles.flex}
              />
              <Btn
                label="Receita"
                onPress={() => setKind('income')}
                selected={kind === 'income'}
                style={styles.flex}
              />
            </View>

            <DatePickerField
              label="Data"
              value={date}
              onChange={setDate}
              maximumDate={new Date()}
            />

            <View style={styles.group}>
              <FieldLabel>Descrição</FieldLabel>
              <Field
                autoCapitalize="sentences"
                onChangeText={setTitle}
                placeholder="Ex.: compra no mercado, salário..."
                value={title}
              />
            </View>

            <View style={styles.group}>
              <FieldLabel>Valor (R$)</FieldLabel>
              <Field
                keyboardType="decimal-pad"
                onChangeText={setAmount}
                placeholder="0,00"
                value={amount}
              />
            </View>

            <View style={styles.group}>
              <FieldLabel>Categoria</FieldLabel>
              <View style={styles.chips}>
                {availableCategories.map((item) => (
                  <Btn
                    key={item.id}
                    icon={(
                      <CategoryIcon
                        color={category === item.name ? HEX.void : resolveCategoryColor(item.color)}
                        icon={item.icon}
                        size={16}
                      />
                    )}
                    label={item.name}
                    onPress={() => setCategory(item.name)}
                    selected={category === item.name}
                  />
                ))}
              </View>
            </View>

            {error ? <Txt color={HEX.alert}>{error}</Txt> : null}
            <Btn
              arrow
              disabled={saving}
              label={saving ? 'Salvando...' : 'Salvar lançamento'}
              onPress={() => void saveTransaction()}
              variant="primary"
            />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(10,11,10,0.88)',
  },
  form: {
    backgroundColor: HEX.panel,
    borderTopColor: HEX.acid,
    borderTopWidth: 2,
    flexShrink: 1,
    maxHeight: '92%',
  },
  content: {
    gap: 16,
    padding: 20,
    paddingBottom: 28,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  group: {
    gap: 8,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  flex: {
    flex: 1,
  },
  close: {
    width: 44,
  },
  backdropPressable: {
    flex: 1,
  },
});
