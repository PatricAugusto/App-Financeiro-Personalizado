import { Button, Card, Progress, Text, XStack, YStack } from 'tamagui';
import { View } from 'react-native';
import type { Analytics, Summary } from '../financeDatabase';
import { formatMoney } from '../financeFormat';
import { COLORS, HEX } from '../theme';
import { MetricCard } from './MetricCard';

export function FinanceDashboard({
  analytics,
  summary,
  error,
  onAddTransaction,
}: {
  analytics: Analytics;
  summary: Summary;
  error: string;
  onAddTransaction: () => void;
}) {
  const monthLabel = new Date()
    .toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
    .toUpperCase();
  const previousMonthExpenseCents = analytics.previousMonthExpenseCents;
  const hasPreviousMonthExpenses = previousMonthExpenseCents > 0;
  const expenseChange = summary.expenseCents - previousMonthExpenseCents;
  const expenseChangePercent = hasPreviousMonthExpenses
    ? Math.round((expenseChange / previousMonthExpenseCents) * 100)
    : 0;
  const comparisonLabel = !hasPreviousMonthExpenses
    ? summary.expenseCents > 0
      ? 'SEM DADOS DE DESPESAS DO MÊS ANTERIOR'
      : 'NENHUMA DESPESA NESTE MÊS'
    : expenseChange === 0
      ? 'MESMO VALOR DO MÊS ANTERIOR'
      : `${expenseChange > 0 ? '+' : ''}${expenseChangePercent}% EM RELAÇÃO AO MÊS ANTERIOR`;
  const comparisonColor = hasPreviousMonthExpenses
    ? expenseChange > 0
      ? COLORS.pink
      : expenseChange < 0
        ? COLORS.blue
        : COLORS.muted
    : COLORS.muted;
  const expenseToIncomePercent = summary.incomeCents > 0
    ? Math.round((summary.expenseCents / summary.incomeCents) * 100)
    : null;

  return (
    <YStack gap={14} mt={20}>
      <XStack items="center" justify="space-between" style={{ flexDirection: 'row' }}>
        <YStack gap={4}>
          <Text color={COLORS.white} fontSize={22} fontWeight="900">
            RESUMO FINANCEIRO
          </Text>
          <Text color={COLORS.muted} fontSize={11} letterSpacing={1}>
            {monthLabel}
          </Text>
        </YStack>
        <Button
          backgroundColor={COLORS.pink}
          color={COLORS.white}
          fontSize={12}
          fontWeight="900"
          h={42}
          onPress={onAddTransaction}
          rounded={14}
        >
          + LANÇAMENTO
        </Button>
      </XStack>

      {error ? <Text color={COLORS.pink} fontSize={13}>{error}</Text> : null}

      <Card
        backgroundColor={COLORS.surface}
        borderColor={COLORS.line}
        borderWidth={1}
        p={18}
        rounded={20}
      >
        <Text color={COLORS.muted} fontSize={11} fontWeight="900" letterSpacing={1}>
          DESPESAS DO MÊS
        </Text>
        <Text color={COLORS.pink} fontSize={32} fontWeight="900" mt={8}>
          {formatMoney(summary.expenseCents)}
        </Text>
        <Text color={comparisonColor} fontSize={11} fontWeight="800" mt={8}>
          {comparisonLabel}
        </Text>
        {hasPreviousMonthExpenses ? (
          <Text color={COLORS.muted} fontSize={11} mt={4}>
            Mês anterior: {formatMoney(previousMonthExpenseCents)}
          </Text>
        ) : null}
      </Card>

      <XStack gap={10} style={{ flexDirection: 'row' }}>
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

      <Card
        backgroundColor={COLORS.surface}
        borderColor={COLORS.line}
        borderWidth={1}
        p={16}
        rounded={20}
      >
        <Text color={COLORS.white} fontSize={15} fontWeight="900">
          DESPESAS POR CATEGORIA
        </Text>
        {analytics.categoryExpenses.length === 0 ? (
          <Text color={COLORS.muted} fontSize={13} mt={12}>
            Registre despesas para ver como seus gastos se distribuem.
          </Text>
        ) : (
          <YStack gap={14} mt={14}>
            {analytics.categoryExpenses.map((category, index) => {
              const percentage = summary.expenseCents > 0
                ? Math.round((category.expenseCents / summary.expenseCents) * 100)
                : 0;
              const barColor = index % 2 === 0 ? HEX.pink : HEX.orange;

              return (
                <YStack key={category.category} gap={7}>
                  <XStack items="center" justify="space-between" style={{ flexDirection: 'row' }}>
                    <Text color={COLORS.white} fontSize={12} fontWeight="800">
                      {category.category}
                    </Text>
                    <Text color={COLORS.muted} fontSize={11}>
                      {formatMoney(category.expenseCents)} · {percentage}%
                    </Text>
                  </XStack>
                  <View style={styles.categoryBarTrack}>
                    <View
                      style={[
                        styles.categoryBarFill,
                        { width: `${percentage}%`, backgroundColor: barColor },
                      ]}
                    />
                  </View>
                </YStack>
              );
            })}
          </YStack>
        )}
      </Card>

      <Card
        backgroundColor={COLORS.surface}
        borderColor={COLORS.line}
        borderWidth={1}
        p={16}
        rounded={20}
      >
        <Text color={COLORS.white} fontSize={15} fontWeight="900">
          RECEITAS E DESPESAS
        </Text>
        {expenseToIncomePercent === null ? (
          <Text color={COLORS.muted} fontSize={13} mt={8}>
            Registre receitas para comparar com as despesas do mês.
          </Text>
        ) : (
          <>
            <Progress
              value={Math.min(expenseToIncomePercent, 100)}
              max={100}
              backgroundColor={COLORS.line}
              style={{ height: 9, marginTop: 12 }}
            >
              <Progress.Indicator backgroundColor={COLORS.blue} />
            </Progress>
            <Text color={COLORS.muted} fontSize={11} mt={8}>
              {expenseToIncomePercent}% das receitas deste mês correspondem a despesas.
            </Text>
          </>
        )}
      </Card>
    </YStack>
  );
}

const styles = {
  categoryBarTrack: {
    height: 8,
    borderRadius: 99,
    backgroundColor: '#34342D',
    overflow: 'hidden' as const,
  },
  categoryBarFill: {
    height: '100%',
    borderRadius: 99,
  },
};
