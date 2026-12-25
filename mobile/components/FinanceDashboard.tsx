import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';
import type { Analytics, CategoryBudget, Summary } from '../financeDatabase';
import { monthKey } from '../financeDate';
import { formatFinancialValue } from '../financeFormat';
import { HEX, resolveCategoryColor } from '../theme';
import { CategoryBudgetList } from './CategoryBudgetList';
import { CategoryIcon } from './CategoryIcon';
import { MetricCard } from './MetricCard';
import { Btn, Panel, SegmentBar, Txt } from './ui';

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
      ? 'Sem despesas no mês anterior para comparar.'
      : 'Nenhuma despesa neste mês.'
    : expenseChange === 0
      ? 'Mesmo valor do mês anterior.'
      : `${expenseChange > 0 ? '+' : ''}${expenseChangePercent}% em relação ao mês anterior.`;
  const comparisonColor = hasPreviousMonthExpenses && expenseChange !== 0
    ? expenseChange > 0
      ? HEX.alert
      : HEX.acid
    : HEX.ash;
  const expenseToIncomePercent = summary.incomeCents > 0
    ? Math.round((summary.expenseCents / summary.incomeCents) * 100)
    : null;

  return (
    <View style={styles.page}>
      <View style={styles.monthRow}>
        <Btn
          accessibilityLabel="Mês anterior"
          label="‹"
          onPress={() => onMonthChange(-1)}
          style={styles.monthButton}
        />
        <Txt size={12} weight="bold" style={styles.month}>{monthLabel}</Txt>
        <Btn
          accessibilityLabel="Próximo mês"
          disabled={!canMoveForward}
          label="›"
          onPress={() => onMonthChange(1)}
          style={styles.monthButton}
        />
      </View>

      {error ? <Txt color={HEX.alert}>{error}</Txt> : null}
      {notificationError ? (
        <Txt color={HEX.warn} size={12}>{notificationError}</Txt>
      ) : null}
      {loading ? <ActivityIndicator color={HEX.acid} /> : null}

      <Panel index="/01" title="Saídas do mês">
        <Txt adjustsFontSizeToFit numberOfLines={1} size={32} weight="bold">
          {formatFinancialValue(summary.expenseCents, showFinancialValues)}
        </Txt>
        <Txt color={comparisonColor} size={11} weight="medium" style={styles.gapTop}>
          {comparisonLabel}
        </Txt>
        {hasPreviousMonthExpenses ? (
          <Txt color={HEX.ash} size={11} style={styles.gapSmall}>
            Mês anterior: {formatFinancialValue(previousMonthExpenseCents, showFinancialValues)}
          </Txt>
        ) : null}
        <Btn
          arrow
          label="Novo lançamento"
          onPress={onAddTransaction}
          style={styles.cta}
          variant="primary"
        />
      </Panel>

      <View style={styles.metrics}>
        <MetricCard
          label="Entradas no mês"
          value={summary.incomeCents}
          showFinancialValues={showFinancialValues}
          color={HEX.acid}
          symbol="↗"
        />
        <MetricCard
          label="Saídas no mês"
          value={summary.expenseCents}
          showFinancialValues={showFinancialValues}
          color={HEX.bone}
          symbol="↙"
        />
      </View>

      <CategoryBudgetList
        budgets={budgets}
        showFinancialValues={showFinancialValues}
        month={monthKey(selectedMonth)}
        canRequestNotifications={Platform.OS !== 'web' && isCurrentMonth}
        notificationsEnabled={notificationsEnabled}
        onSave={onSaveBudget}
        onEnableNotifications={onEnableNotifications}
      />

      <Panel index="/03" title="Fluxo de saída">
        {analytics.categoryExpenses.length === 0 ? (
          <Txt color={HEX.ash} size={12}>
            Registre despesas para ver para onde o dinheiro está indo.
          </Txt>
        ) : (
          <View style={styles.categories}>
            {analytics.categoryExpenses.map((category) => {
              const percentage = summary.expenseCents > 0
                ? Math.round((category.expenseCents / summary.expenseCents) * 100)
                : 0;
              const color = resolveCategoryColor(category.color);

              return (
                <View key={category.category} style={styles.category}>
                  <View style={styles.categoryHeader}>
                    <CategoryIcon color={color} icon={category.icon} size={16} />
                    <Txt numberOfLines={1} size={12} weight="medium" style={styles.flex}>
                      {category.category}
                    </Txt>
                    <Txt color={HEX.ash} size={11}>
                      {formatFinancialValue(category.expenseCents, showFinancialValues)} / {percentage}%
                    </Txt>
                  </View>
                  <SegmentBar color={color} percentage={percentage} />
                </View>
              );
            })}
          </View>
        )}
      </Panel>

      <Panel index="/04" title="Carga de gastos">
        {expenseToIncomePercent === null ? (
          <Txt color={HEX.ash} size={12}>
            Registre entradas para comparar com os gastos do mês.
          </Txt>
        ) : (
          <>
            <SegmentBar
              color={expenseToIncomePercent >= 100 ? HEX.alert : HEX.acid}
              percentage={expenseToIncomePercent}
            />
            <Txt color={HEX.ash} size={11} style={styles.gapTop}>
              As despesas equivalem a {expenseToIncomePercent}% das entradas deste mês.
            </Txt>
          </>
        )}
      </Panel>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    gap: 12,
    paddingTop: 14,
  },
  monthRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  monthButton: {
    width: 48,
  },
  month: {
    flex: 1,
    textAlign: 'center',
  },
  gapTop: {
    marginTop: 10,
  },
  gapSmall: {
    marginTop: 4,
  },
  cta: {
    marginTop: 16,
  },
  metrics: {
    flexDirection: 'row',
    gap: 12,
  },
  categories: {
    gap: 14,
  },
  category: {
    gap: 8,
  },
  categoryHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  flex: {
    flex: 1,
  },
});
