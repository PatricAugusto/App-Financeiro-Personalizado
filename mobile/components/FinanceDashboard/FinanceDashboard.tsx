import { ActivityIndicator, Platform, View } from 'react-native';
import type { Analytics, CategoryBudget, Summary } from '../../financeDatabase';
import { monthKey } from '../../financeDate';
import { formatFinancialValue } from '../../financeFormat';
import { HEX, resolveCategoryColor } from '../../theme';
import { Btn } from '../Btn/Btn';
import { CategoryBudgetList } from '../CategoryBudgetList/CategoryBudgetList';
import { CategoryIcon } from '../CategoryIcon/CategoryIcon';
import { Icon } from '../Icon/Icon';
import { Panel } from '../Panel/Panel';
import { SegmentBar } from '../SegmentBar/SegmentBar';
import { Txt } from '../Txt/Txt';
import { styles } from './FinanceDashboard.styles';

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
  const previous = analytics.previousMonthExpenseCents;
  const change = previous > 0
    ? Math.round(((summary.expenseCents - previous) / previous) * 100)
    : null;
  const incomeUsed = summary.incomeCents > 0
    ? Math.round((summary.expenseCents / summary.incomeCents) * 100)
    : null;

  return (
    <View style={styles.page}>
      <View style={styles.monthRow}>
        <Btn
          accessibilityLabel="Mês anterior"
          icon={<Icon color={HEX.bone} name="left" />}
          onPress={() => onMonthChange(-1)}
          style={styles.monthButton}
        />
        <Txt size={12} weight="bold" style={styles.month}>{monthLabel}</Txt>
        <Btn
          accessibilityLabel="Próximo mês"
          disabled={!canMoveForward}
          icon={<Icon color={HEX.bone} name="right" />}
          onPress={() => onMonthChange(1)}
          style={styles.monthButton}
        />
      </View>

      {error ? <Txt color={HEX.alert}>{error}</Txt> : null}
      {notificationError ? (
        <Txt color={HEX.warn} size={12}>{notificationError}</Txt>
      ) : null}
      {loading ? <ActivityIndicator color={HEX.acid} /> : null}

      <Panel index="/01" title="Saídas">
        <View style={styles.total}>
          <Txt adjustsFontSizeToFit numberOfLines={1} size={30} weight="bold" style={styles.flex}>
            {formatFinancialValue(summary.expenseCents, showFinancialValues)}
          </Txt>
          {change !== null ? (
            <Txt
              accessibilityLabel={`${change}% em relação ao mês anterior`}
              color={change > 0 ? HEX.alert : HEX.acid}
              size={13}
              weight="bold"
            >
              {change > 0 ? '▲' : change < 0 ? '▼' : '='} {Math.abs(change)}%
            </Txt>
          ) : null}
        </View>
        {incomeUsed !== null ? (
          <View style={styles.usage}>
            <SegmentBar color={incomeUsed >= 100 ? HEX.alert : HEX.acid} percentage={incomeUsed} />
            <Txt color={HEX.ash} size={10}>{incomeUsed}% das entradas</Txt>
          </View>
        ) : null}
      </Panel>

      <Panel index="/02" title="Para onde foi">
        {analytics.categoryExpenses.length === 0 ? (
          <Txt color={HEX.ash} size={12}>Sem despesas neste mês</Txt>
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
                      {formatFinancialValue(category.expenseCents, showFinancialValues)}
                    </Txt>
                  </View>
                  <SegmentBar color={color} percentage={percentage} />
                </View>
              );
            })}
          </View>
        )}
      </Panel>

      <CategoryBudgetList
        budgets={budgets}
        canRequestNotifications={Platform.OS !== 'web' && isCurrentMonth}
        month={monthKey(selectedMonth)}
        notificationsEnabled={notificationsEnabled}
        onEnableNotifications={onEnableNotifications}
        onSave={onSaveBudget}
        showFinancialValues={showFinancialValues}
      />
    </View>
  );
}
