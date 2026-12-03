import { View } from 'react-native';
import { Button, Text, XStack, YStack } from 'tamagui';
import type { Transaction } from '../financeDatabase';
import { formatFinancialValue } from '../financeFormat';
import { COLORS, HEX } from '../theme';

export function TransactionRow({
  onDelete,
  onEdit,
  transaction,
  showFinancialValues,
  categoryIcon,
  categoryColor,
}: {
  onDelete: () => void;
  onEdit: () => void;
  transaction: Transaction;
  showFinancialValues: boolean;
  categoryIcon?: string;
  categoryColor?: string;
}) {
  const isIncome = transaction.kind === 'income';
  const color = isIncome ? COLORS.blue : COLORS.pink;
  const iconColor = categoryColor ?? (isIncome ? HEX.blue : HEX.pink);
  const date = new Date(transaction.createdAt).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
  });

  return (
    <YStack
      backgroundColor={COLORS.surface}
      borderColor={COLORS.line}
      rounded={16}
      borderWidth={1}
      gap={10}
      p={12}
    >
      <XStack items="center" gap={12} style={{ flexDirection: 'row' }}>
        <View style={[styles.icon, { backgroundColor: `${iconColor}20` }]}>
          <Text style={{ color: iconColor }} fontSize={18} fontWeight="900">
            {categoryIcon ?? (isIncome ? '↗' : '↙')}
          </Text>
        </View>
        <YStack flex={1} gap={4}>
          <Text color={COLORS.white} fontSize={14} fontWeight="800" numberOfLines={1}>
            {transaction.title}
          </Text>
          <Text color={COLORS.muted} fontSize={11} numberOfLines={1}>
            {transaction.category} · {date}
          </Text>
        </YStack>
        <Text color={color} fontSize={14} fontWeight="900" numberOfLines={1}>
          {isIncome ? '+' : '−'} {formatFinancialValue(transaction.amountCents, showFinancialValues)}
        </Text>
      </XStack>
      <XStack gap={8} justify="flex-end" style={{ flexDirection: 'row' }}>
        <Button
          backgroundColor={COLORS.field}
          color={COLORS.white}
          fontSize={10}
          fontWeight="900"
          h={34}
          onPress={onEdit}
          rounded={10}
          w={82}
        >
          EDITAR
        </Button>
        <Button
          backgroundColor={COLORS.field}
          color={COLORS.pink}
          fontSize={10}
          fontWeight="900"
          h={34}
          onPress={onDelete}
          rounded={10}
          w={82}
        >
          EXCLUIR
        </Button>
      </XStack>
    </YStack>
  );
}

const styles = {
  icon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
};
