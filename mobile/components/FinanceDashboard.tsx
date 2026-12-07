import { ActivityIndicator, Platform, View } from 'react-native';
import { Button, Card, Progress, Text, XStack, YStack } from 'tamagui';
import type { Analytics, CategoryBudget, Summary } from '../financeDatabase';
import { monthKey } from '../financeDate';
import { formatFinancialValue } from '../financeFormat';
import { COLORS, HEX } from '../theme';
import { CategoryBudgetList } from './CategoryBudgetList';
import { MetricCard } from './MetricCard';

export function FinanceDashboard({
  analytics,
  summary,
  showFinancialValues,
  budgets,
  selectedMonth,
  error,
  notificationError,
  loading,
  notificationsEnabled,
  onAddTransaction,
  onMonthChange,
  onSaveBudget,
  onEnableNotifications,
}: {
  analytics: Analytics;
  summary: Summary;
  showFinancialValues: boolean;
  budgets: CategoryBudget[];
  selectedMonth: Date;
  error: string;
  notificationError: string;
  loading: boolean;
  notificationsEnabled: boolean;
  onAddTransaction: () => void;
  onMonthChange: (offset: number) => void;
  onSaveBudget: (
    categoryId: number,
    month: string,
    amountCents: number | null,
    repeatMonthly: boolean,
  ) => Promise<void>;
  onEnableNotifications: () => Promise<boolean>;
}) {
  const monthLabel = selectedMonth
    .toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
    .toUpperCase();
  const isCurrentMonth = monthKey(selectedMonth) === monthKey(new Date());
  const canMoveForward = selectedMonth.getFullYear() < new Date().getFullYear() ||
    selectedMonth.getMonth() < new Date().getMonth();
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
      <YStack gap={12}>
        <YStack gap={4}>
          <Text color={COLORS.white} fontSize={22} fontWeight="900">
            CRÔNICAS DO REINO
          </Text>
          <XStack items="center" gap={8} style={{ flexDirection: 'row' }}>
            <Button
              backgroundColor={COLORS.field}
              color={COLORS.white}
              fontSize={18}
              h={36}
              onPress={() => onMonthChange(-1)}
              rounded={10}
              w={40}
            >
              ‹
            </Button>
            <Text color={COLORS.muted} flex={1} fontSize={11} letterSpacing={1} text="center">
              {monthLabel}
            </Text>
            <Button
              backgroundColor={COLORS.field}
              color={COLORS.white}
              disabled={!canMoveForward}
              fontSize={18}
              h={36}
              onPress={() => onMonthChange(1)}
              opacity={canMoveForward ? 1 : 0.4}
              rounded={10}
              w={40}
            >
              ›
            </Button>
          </XStack>
        </YStack>
        <Button
          backgroundColor={COLORS.orange}
          color={COLORS.white}
          fontSize={12}
          fontWeight="900"
          h={42}
          onPress={onAddTransaction}
          rounded={14}
          w="100%"
        >
          + REGISTRAR MOVIMENTAÇÃO
        </Button>
      </YStack>

      {error ? <Text color={COLORS.pink} fontSize={13}>{error}</Text> : null}
      {notificationError ? (
        <Text color={COLORS.orange} fontSize={12}>{notificationError}</Text>
      ) : null}
      {loading ? <ActivityIndicator color={HEX.lime} /> : null}

      <Card
        backgroundColor={COLORS.surface}
        borderColor={COLORS.line}
        borderWidth={1}
        p={18}
        rounded={20}
      >
        <Text color={COLORS.muted} fontSize={11} fontWeight="900" letterSpacing={1}>
          OURO GASTO NESTE MÊS
        </Text>
        <Text color={COLORS.pink} fontSize={32} fontWeight="900" mt={8}>
          {formatFinancialValue(summary.expenseCents, showFinancialValues)}
        </Text>
        <Text color={comparisonColor} fontSize={11} fontWeight="800" mt={8}>
          {comparisonLabel}
        </Text>
        {hasPreviousMonthExpenses ? (
          <Text color={COLORS.muted} fontSize={11} mt={4}>
            Mês anterior: {formatFinancialValue(previousMonthExpenseCents, showFinancialValues)}
          </Text>
        ) : null}
      </Card>

      <XStack gap={10} style={{ flexDirection: 'row' }}>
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

      <CategoryBudgetList
        budgets={budgets}
        showFinancialValues={showFinancialValues}
        month={monthKey(selectedMonth)}
        canRequestNotifications={Platform.OS !== 'web' && isCurrentMonth}
        notificationsEnabled={notificationsEnabled}
        onSave={onSaveBudget}
        onEnableNotifications={onEnableNotifications}
      />

      <Card
        backgroundColor={COLORS.surface}
        borderColor={COLORS.line}
        borderWidth={1}
        p={16}
        rounded={20}
      >
        <Text color={COLORS.white} fontSize={15} fontWeight="900">
          PARA ONDE FOI O OURO
        </Text>
        {analytics.categoryExpenses.length === 0 ? (
          <Text color={COLORS.muted} fontSize={13} mt={12}>
            Registre gastos para descobrir para onde seu ouro está indo.
          </Text>
        ) : (
          <YStack gap={14} mt={14}>
            {analytics.categoryExpenses.map((category, index) => {
              const percentage = summary.expenseCents > 0
                ? Math.round((category.expenseCents / summary.expenseCents) * 100)
                : 0;
              const barColor = category.color || (index % 2 === 0 ? HEX.pink : HEX.orange);

              return (
                <YStack key={category.category} gap={7}>
                  <XStack items="center" justify="space-between" style={{ flexDirection: 'row' }}>
                    <Text color={COLORS.white} fontSize={12} fontWeight="800">
                      {category.icon} {category.category}
                    </Text>
                    <Text color={COLORS.muted} fontSize={11}>
                      {formatFinancialValue(category.expenseCents, showFinancialValues)} · {percentage}%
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
          ENTRADAS E SAÍDAS DO TESOURO
        </Text>
        {expenseToIncomePercent === null ? (
          <Text color={COLORS.muted} fontSize={13} mt={8}>
            Registre entradas de ouro para comparar com os gastos do mês.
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
              {expenseToIncomePercent}% do ouro recebido neste mês corresponde a gastos.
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
    backgroundColor: HEX.moss,
    overflow: 'hidden' as const,
  },
  categoryBarFill: {
    height: '100%',
    borderRadius: 99,
  },
};
