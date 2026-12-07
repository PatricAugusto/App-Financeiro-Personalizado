import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
} from 'react-native';
import { Button, Input, Text, XStack, YStack } from 'tamagui';
import type { Category, NewTransaction, Transaction, TransactionKind } from '../financeDatabase';
import { dateInputValue, storedDateInputValue } from '../financeDate';
import { parseAmount } from '../financeFormat';
import { COLORS } from '../theme';
import { DatePickerField } from './DatePickerField';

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
        <YStack
          backgroundColor={COLORS.surface}
          borderColor={COLORS.line}
          style={styles.form}
          borderWidth={1}
          gap={16}
          p={20}
          pb={28}
          w="100%"
        >
          <XStack items="center" justify="space-between" style={{ flexDirection: 'row' }}>
            <YStack>
              <Text color={COLORS.lime} fontSize={11} fontWeight="900" letterSpacing={1.4}>
                NOVO REGISTRO DA JORNADA
              </Text>
              <Text color={COLORS.white} fontSize={24} fontWeight="900">
                {transaction ? 'Editar registro' : 'Novo registro'}
              </Text>
            </YStack>
            <Button
              backgroundColor={COLORS.line}
              rounded={20}
              color={COLORS.white}
              disabled={saving}
              h={40}
              onPress={closeForm}
              w={40}
            >
              ×
            </Button>
          </XStack>

          <XStack backgroundColor={COLORS.field} rounded={14} p={4} style={{ flexDirection: 'row' }}>
            <KindButton
              active={kind === 'expense'}
              label="DESPESA"
              onPress={() => setKind('expense')}
              selectedColor={COLORS.pink}
            />
            <KindButton
              active={kind === 'income'}
              label="RECEITA"
              onPress={() => setKind('income')}
              selectedColor={COLORS.blue}
            />
          </XStack>

          <DatePickerField
            label="DATA DO REGISTRO"
            value={date}
            onChange={setDate}
            maximumDate={new Date()}
          />

          <YStack gap={8}>
            <FieldLabel>DESCRIÇÃO DO REGISTRO</FieldLabel>
            <Input
              autoCapitalize="sentences"
              backgroundColor={COLORS.field}
              borderColor={COLORS.fieldBorder}
              rounded={13}
              color={COLORS.white}
              onChangeText={setTitle}
              placeholder="Ex.: compra no mercado, salário..."
              value={title}
            />
          </YStack>

          <YStack gap={8}>
            <FieldLabel>VALOR (R$)</FieldLabel>
            <Input
              backgroundColor={COLORS.field}
              borderColor={COLORS.fieldBorder}
              rounded={13}
              color={COLORS.white}
              keyboardType="decimal-pad"
              onChangeText={setAmount}
              placeholder="0,00"
              value={amount}
            />
          </YStack>

          <YStack gap={8}>
            <FieldLabel>CATEGORIA</FieldLabel>
            <XStack flexWrap="wrap" gap={8} style={{ flexDirection: 'row' }}>
              {availableCategories.map((item) => (
                <Button
                  key={item.id}
                  backgroundColor={COLORS.field}
                  borderColor={COLORS.fieldBorder}
                  rounded={18}
                  borderWidth={1}
                  color={category === item.name ? COLORS.background : COLORS.white}
                  h={36}
                  onPress={() => setCategory(item.name)}
                  px={12}
                  style={category === item.name
                    ? { backgroundColor: item.color, borderColor: item.color }
                    : undefined}
                >
                  {item.icon} {item.name}
                </Button>
              ))}
            </XStack>
          </YStack>

          {error ? <Text color={COLORS.pink} fontSize={13}>{error}</Text> : null}
          <Button
            backgroundColor={COLORS.orange}
            rounded={14}
            color={COLORS.background}
            disabled={saving}
            fontSize={14}
            fontWeight="900"
            h={52}
            onPress={() => void saveTransaction()}
            opacity={saving ? 0.7 : 1}
          >
            {saving ? 'SALVANDO...' : 'REGISTRAR MOVIMENTAÇÃO'}
          </Button>
        </YStack>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function KindButton({
  active,
  label,
  onPress,
  selectedColor,
}: {
  active: boolean;
  label: string;
  onPress: () => void;
  selectedColor: 'pink' | 'blue';
}) {
  return (
    <Button
      backgroundColor={active ? selectedColor : COLORS.field}
      rounded={11}
      color={active ? COLORS.background : COLORS.muted}
      flex={1}
      fontSize={12}
      fontWeight="900"
      h={42}
      onPress={onPress}
    >
      {label}
    </Button>
  );
}

function FieldLabel({ children }: { children: string }) {
  return (
    <Text color={COLORS.muted} fontSize={11} fontWeight="800" letterSpacing={1}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(20,32,28,0.88)',
  },
  form: {
    flexShrink: 0,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  backdropPressable: {
    flex: 1,
  },
});
