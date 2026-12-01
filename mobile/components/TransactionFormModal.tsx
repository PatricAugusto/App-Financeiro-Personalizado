import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
} from 'react-native';
import { Button, Input, Text, XStack, YStack } from 'tamagui';
import type { NewTransaction, TransactionKind } from '../financeDatabase';
import { parseAmount } from '../financeFormat';
import { CATEGORIES, COLORS } from '../theme';

export function TransactionFormModal({
  visible,
  onClose,
  onSubmit,
  onSaved,
}: {
  visible: boolean;
  onClose: () => void;
  onSubmit: (transaction: NewTransaction) => Promise<void>;
  onSaved: () => void;
}) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [kind, setKind] = useState<TransactionKind>('expense');
  const [category, setCategory] = useState(CATEGORIES[0]);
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

    setSaving(true);
    setError('');
    try {
      await onSubmit({
        title: trimmedTitle,
        amountCents,
        kind,
        category,
      });
      setTitle('');
      setAmount('');
      setKind('expense');
      setCategory(CATEGORIES[0]);
      onClose();
      onSaved();
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : 'Não foi possível salvar o lançamento.',
      );
    } finally {
      setSaving(false);
    }
  }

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
                NOVA MOVIMENTAÇÃO
              </Text>
              <Text color={COLORS.white} fontSize={24} fontWeight="900">
                Novo lançamento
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

          <YStack gap={8}>
            <FieldLabel>DESCRIÇÃO</FieldLabel>
            <Input
              autoCapitalize="sentences"
              backgroundColor={COLORS.field}
              borderColor={COLORS.fieldBorder}
              rounded={13}
              color={COLORS.white}
              onChangeText={setTitle}
              placeholder="Ex.: mercado, salário..."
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
              {CATEGORIES.map((item) => (
                <Button
                  key={item}
                  backgroundColor={category === item ? COLORS.lime : COLORS.field}
                  borderColor={category === item ? COLORS.lime : COLORS.fieldBorder}
                  rounded={18}
                  borderWidth={1}
                  color={category === item ? COLORS.background : COLORS.white}
                  h={36}
                  onPress={() => setCategory(item)}
                  px={12}
                >
                  {item}
                </Button>
              ))}
            </XStack>
          </YStack>

          {error ? <Text color={COLORS.pink} fontSize={13}>{error}</Text> : null}
          <Button
            backgroundColor={COLORS.lime}
            rounded={14}
            color={COLORS.background}
            disabled={saving}
            fontSize={14}
            fontWeight="900"
            h={52}
            onPress={() => void saveTransaction()}
            opacity={saving ? 0.7 : 1}
          >
            {saving ? 'SALVANDO...' : 'SALVAR LANÇAMENTO'}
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
    backgroundColor: 'rgba(0,0,0,0.68)',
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
