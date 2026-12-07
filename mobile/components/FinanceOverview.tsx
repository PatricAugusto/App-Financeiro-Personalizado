import { ActivityIndicator, StyleSheet } from 'react-native';
import { Button, Card, Progress, Text, XStack, YStack } from 'tamagui';
import type {
  Category,
  Summary,
  Transaction,
  TransactionFilters as TransactionFilterValues,
} from '../financeDatabase';
import { formatFinancialValue } from '../financeFormat';
import { COLORS } from '../theme';
import { MetricCard } from './MetricCard';
import { TransactionRow } from './TransactionRow';
import { TransactionFilters } from './TransactionFilters';

export function FinanceOverview({
  summary,
  showFinancialValues,
  transactions,
  categories,
  activeFilters,
  filtering,
  error,
  onAddTransaction,
  onDeleteTransaction,
  onEditTransaction,
  onApplyFilters,
}: {
  summary: Summary;
  showFinancialValues: boolean;
  transactions: Transaction[];
  categories: Category[];
  activeFilters: TransactionFilterValues;
  filtering: boolean;
  error: string;
  onAddTransaction: () => void;
  onDeleteTransaction: (transaction: Transaction) => void;
  onEditTransaction: (transaction: Transaction) => void;
  onApplyFilters: (filters: TransactionFilterValues) => void;
}) {
  return (
    <>
      <Card
        backgroundColor={COLORS.gold}
        borderColor={COLORS.gold}
        rounded={26}
        borderWidth={1}
        p={20}
        mt={20}
        style={styles.balanceCard}
      >
        <XStack items="center" justify="space-between" style={{ flexDirection: 'row' }}>
          <Text color={COLORS.background} fontSize={11} fontWeight="900" letterSpacing={1.5}>
            TESOURO ATUAL
          </Text>
          <Text color={COLORS.background} fontSize={22}>✳</Text>
        </XStack>
        <Text color={COLORS.background} fontSize={34} fontWeight="900" letterSpacing={-1.8} mt={12}>
          {formatFinancialValue(summary.balanceCents, showFinancialValues)}
        </Text>
        <Text color={COLORS.background} fontSize={12} fontWeight="700" mt={16}>
          OURO RECEBIDO MENOS OURO GASTO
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
              SUA JORNADA
            </Text>
            <Text color={COLORS.muted} fontSize={12} mt={4}>
              10 XP por registro
            </Text>
          </YStack>
          <Text color={COLORS.gold} fontSize={20} fontWeight="900">
            {summary.xp} XP
          </Text>
        </XStack>
        <Progress
          value={summary.xpIntoLevel}
          max={summary.xpToNextLevel}
          backgroundColor={COLORS.line}
          style={{ height: 9, marginTop: 12 }}
        >
          <Progress.Indicator backgroundColor={COLORS.lime} />
        </Progress>
        <Text color={COLORS.muted} fontSize={11} mt={8}>
          {summary.xpToNextLevel - summary.xpIntoLevel} XP até o próximo nível
        </Text>
      </Card>

      <XStack gap={12} mt={16} style={{ flexDirection: 'row' }}>
        <MetricCard
          label="OURO RECEBIDO ESTE MÊS"
          value={summary.incomeCents}
          showFinancialValues={showFinancialValues}
          color="blue"
          symbol="↗"
        />
        <MetricCard
          label="OURO GASTO ESTE MÊS"
          value={summary.expenseCents}
          showFinancialValues={showFinancialValues}
          color="pink"
          symbol="↙"
        />
      </XStack>

      <YStack gap={12} mt={24} mb={12}>
        <YStack gap={0}>
          <Text color={COLORS.white} fontSize={20} fontWeight="900" letterSpacing={-0.6}>
            REGISTROS DA JORNADA
          </Text>
          <Text color={COLORS.muted} fontSize={11} letterSpacing={1}>
            ACOMPANHE O FLUXO DO SEU OURO
          </Text>
        </YStack>
        <Button
          backgroundColor={COLORS.orange}
          rounded={14}
          color={COLORS.white}
          fontSize={13}
          fontWeight="900"
          h={44}
          onPress={onAddTransaction}
          w="100%"
        >
          + REGISTRAR MOVIMENTAÇÃO
        </Button>
      </YStack>

      <TransactionFilters
        categories={categories}
        activeFilters={activeFilters}
        onApply={onApplyFilters}
      />

      {error ? (
        <Text color={COLORS.pink} fontSize={13} mb={12}>
          {error}
        </Text>
      ) : null}
      {filtering ? (
        <ActivityIndicator color={COLORS.lime} style={styles.loader} />
      ) : transactions.length === 0 ? (
        <Card
          backgroundColor={COLORS.surface}
          borderColor={COLORS.line}
          rounded={18}
          borderWidth={1}
          p={16}
        >
          <Text color={COLORS.white} fontSize={15} fontWeight="800">
            {hasActiveFilters(activeFilters)
              ? 'Nenhum registro encontrado'
              : 'Sua jornada começa aqui'}
          </Text>
          <Text color={COLORS.muted} fontSize={13} mt={8}>
            {hasActiveFilters(activeFilters)
              ? 'Ajuste os filtros da busca e tente novamente.'
              : 'Registre uma entrada ou saída de ouro para acompanhar seu tesouro.'}
          </Text>
        </Card>
      ) : (
        <YStack gap={8}>
          {transactions.map((transaction) => {
            const category = categories.find((item) => item.name === transaction.category);
            return (
              <TransactionRow
                key={transaction.id}
                onDelete={() => onDeleteTransaction(transaction)}
                onEdit={() => onEditTransaction(transaction)}
                transaction={transaction}
                showFinancialValues={showFinancialValues}
                categoryIcon={category?.icon}
                categoryColor={category?.color}
              />
            );
          })}
        </YStack>
      )}

      <Text color="dust" fontSize={10} fontWeight="800" letterSpacing={1.3} text="center" mt={20}>
        LOOT · SUA JORNADA FINANCEIRA
      </Text>
    </>
  );
}

const styles = StyleSheet.create({
  balanceCard: {
    transform: [{ rotate: '-1deg' }],
  },
  loader: {
    marginVertical: 24,
  },
});

function hasActiveFilters(filters: TransactionFilterValues) {
  return Boolean(
    filters.search ||
    filters.category ||
    (filters.kind && filters.kind !== 'all') ||
    filters.fromDate ||
    filters.toDate ||
    filters.minAmountCents !== null && filters.minAmountCents !== undefined ||
    filters.maxAmountCents !== null && filters.maxAmountCents !== undefined,
  );
}
