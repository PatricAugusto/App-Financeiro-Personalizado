import { StyleSheet } from 'react-native';
import { Button, Card, Progress, Text, XStack, YStack } from 'tamagui';
import type { Summary, Transaction } from '../financeDatabase';
import { formatMoney } from '../financeFormat';
import { COLORS } from '../theme';
import { MetricCard } from './MetricCard';
import { TransactionRow } from './TransactionRow';

export function FinanceOverview({
  summary,
  transactions,
  error,
  onAddTransaction,
  onDeleteTransaction,
}: {
  summary: Summary;
  transactions: Transaction[];
  error: string;
  onAddTransaction: () => void;
  onDeleteTransaction: (transaction: Transaction) => void;
}) {
  return (
    <>
      <Card
        backgroundColor={COLORS.lime}
        borderColor={COLORS.lime}
        rounded={26}
        borderWidth={1}
        p={20}
        mt={20}
        style={styles.balanceCard}
      >
        <XStack items="center" justify="space-between" style={{ flexDirection: 'row' }}>
          <Text color={COLORS.background} fontSize={11} fontWeight="900" letterSpacing={1.5}>
            SALDO ATUAL
          </Text>
          <Text color={COLORS.background} fontSize={22}>✳</Text>
        </XStack>
        <Text color={COLORS.background} fontSize={34} fontWeight="900" letterSpacing={-1.8} mt={12}>
          {formatMoney(summary.balanceCents)}
        </Text>
        <Text color={COLORS.background} fontSize={12} fontWeight="700" mt={16}>
          RECEITAS MENOS DESPESAS
        </Text>
      </Card>

      <Card
        backgroundColor={COLORS.surface}
        borderColor={COLORS.line}
        rounded={20}
        borderWidth={1}
        p={16}
        mt={16}
      >
        <XStack items="center" justify="space-between" style={{ flexDirection: 'row' }}>
          <YStack>
            <Text color={COLORS.white} fontSize={15} fontWeight="900">
              SEU PROGRESSO
            </Text>
            <Text color={COLORS.muted} fontSize={12} mt={4}>
              10 pontos por lançamento
            </Text>
          </YStack>
          <Text color={COLORS.orange} fontSize={20} fontWeight="900">
            {summary.xp} PTS
          </Text>
        </XStack>
        <Progress
          value={summary.xpIntoLevel}
          max={summary.xpToNextLevel}
          backgroundColor={COLORS.line}
          style={{ height: 9, marginTop: 12 }}
        >
          <Progress.Indicator backgroundColor={COLORS.pink} />
        </Progress>
        <Text color={COLORS.muted} fontSize={11} mt={8}>
          {summary.xpToNextLevel - summary.xpIntoLevel} pontos até a próxima faixa
        </Text>
      </Card>

      <XStack gap={12} mt={16} style={{ flexDirection: 'row' }}>
        <MetricCard
          label="RECEITAS DO MÊS"
          value={summary.incomeCents}
          color="blue"
          symbol="↗"
        />
        <MetricCard
          label="DESPESAS DO MÊS"
          value={summary.expenseCents}
          color="pink"
          symbol="↙"
        />
      </XStack>

      <XStack items="center" justify="space-between" mt={24} mb={12} style={{ flexDirection: 'row' }}>
        <YStack gap={0}>
          <Text color={COLORS.white} fontSize={20} fontWeight="900" letterSpacing={-0.6}>
            ÚLTIMOS LANÇAMENTOS
          </Text>
          <Text color={COLORS.muted} fontSize={11} letterSpacing={1}>
            ACOMPANHE SUAS MOVIMENTAÇÕES
          </Text>
        </YStack>
        <Button
          backgroundColor={COLORS.pink}
          rounded={14}
          color={COLORS.white}
          fontSize={13}
          fontWeight="900"
          h={44}
          onPress={onAddTransaction}
        >
          + LANÇAMENTO
        </Button>
      </XStack>

      {error ? (
        <Text color={COLORS.pink} fontSize={13} mb={12}>
          {error}
        </Text>
      ) : null}
      {transactions.length === 0 ? (
        <Card
          backgroundColor={COLORS.surface}
          borderColor={COLORS.line}
          rounded={18}
          borderWidth={1}
          p={16}
        >
          <Text color={COLORS.white} fontSize={15} fontWeight="800">
            Nenhum lançamento por enquanto
          </Text>
          <Text color={COLORS.muted} fontSize={13} mt={8}>
            Adicione uma receita ou despesa para começar a acompanhar suas finanças.
          </Text>
        </Card>
      ) : (
        <YStack gap={8}>
          {transactions.map((transaction) => (
            <TransactionRow
              key={transaction.id}
              onDelete={() => onDeleteTransaction(transaction)}
              transaction={transaction}
            />
          ))}
        </YStack>
      )}

      <Text color="dust" fontSize={10} fontWeight="800" letterSpacing={1.3} text="center" mt={20}>
        KANE · FINANÇAS NO SEU RITMO
      </Text>
    </>
  );
}

const styles = StyleSheet.create({
  balanceCard: {
    transform: [{ rotate: '-1deg' }],
  },
});
