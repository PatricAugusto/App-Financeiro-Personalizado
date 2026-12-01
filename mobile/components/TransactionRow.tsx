import { View } from 'react-native';
import { Button, Text, XStack, YStack } from 'tamagui';
import type { Transaction } from '../financeDatabase';
import { formatMoney } from '../financeFormat';
import { COLORS, HEX } from '../theme';

export function TransactionRow({
  onDelete,
  transaction,
}: {
  onDelete: () => void;
  transaction: Transaction;
}) {
  const isIncome = transaction.kind === 'income';
  const color = isIncome ? COLORS.blue : COLORS.pink;
  const hexColor = isIncome ? HEX.blue : HEX.pink;
  const date = new Date(transaction.createdAt).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
  });

  return (
    <XStack
      items="center"
      backgroundColor={COLORS.surface}
      borderColor={COLORS.line}
      rounded={16}
      borderWidth={1}
      gap={12}
      p={12}
      style={{ flexDirection: 'row' }}
    >
      <View style={[styles.icon, { backgroundColor: `${hexColor}20` }]}>
        <Text color={color} fontSize={18} fontWeight="900">
          {isIncome ? '↗' : '↙'}
        </Text>
      </View>
      <YStack flex={1} gap={4}>
        <Text color={COLORS.white} fontSize={14} fontWeight="800" numberOfLines={1}>
          {transaction.title}
        </Text>
        <Text color={COLORS.muted} fontSize={11}>
          {transaction.category} · {date}
        </Text>
      </YStack>
      <Text color={color} fontSize={14} fontWeight="900">
        {isIncome ? '+' : '−'} {formatMoney(transaction.amountCents)}
      </Text>
      <Button
        backgroundColor={COLORS.field}
        color={COLORS.pink}
        fontSize={9}
        fontWeight="900"
        h={34}
        onPress={onDelete}
        px={7}
        rounded={10}
      >
        EXCLUIR
      </Button>
    </XStack>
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
