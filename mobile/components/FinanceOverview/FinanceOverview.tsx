import { ActivityIndicator, View } from 'react-native';
import type {
  Category,
  Summary,
  Transaction,
  TransactionFilters as TransactionFilterValues,
} from '../../financeDatabase';
import { formatFinancialValue } from '../../financeFormat';
import { HEX } from '../../theme';
import { HeroArt } from '../HeroArt/HeroArt';
import { Panel } from '../Panel/Panel';
import { TransactionFilters } from '../TransactionFilters/TransactionFilters';
import { TransactionList } from '../TransactionList/TransactionList';
import { Txt } from '../Txt/Txt';
import { styles } from './FinanceOverview.styles';

export function FinanceOverview({
  summary,
  showFinancialValues,
  transactions,
  categories,
  activeFilters,
  filtering,
  error,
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
  onDeleteTransaction: (transaction: Transaction) => void;
  onEditTransaction: (transaction: Transaction) => void;
  onApplyFilters: (filters: TransactionFilterValues) => void;
}) {
  const money = (cents: number) => formatFinancialValue(cents, showFinancialValues);

  return (
    <View style={styles.page}>
      <Panel>
        <HeroArt />
        <Txt
          accessibilityLabel={`Saldo ${money(summary.balanceCents)}`}
          adjustsFontSizeToFit
          color={summary.balanceCents < 0 ? HEX.alert : HEX.bone}
          numberOfLines={1}
          size={36}
          weight="bold"
          style={styles.balance}
        >
          {money(summary.balanceCents)}
        </Txt>
        <View style={styles.flow}>
          <Txt accessibilityLabel={`Entradas no mês ${money(summary.incomeCents)}`} color={HEX.acid} size={13} weight="bold">
            ↗ {money(summary.incomeCents)}
          </Txt>
          <Txt accessibilityLabel={`Saídas no mês ${money(summary.expenseCents)}`} size={13} weight="bold">
            ↙ {money(summary.expenseCents)}
          </Txt>
        </View>
      </Panel>

      <TransactionFilters
        activeFilters={activeFilters}
        categories={categories}
        onApply={onApplyFilters}
      />

      {error ? <Txt color={HEX.alert}>{error}</Txt> : null}
      {filtering ? (
        <ActivityIndicator color={HEX.acid} style={styles.loader} />
      ) : transactions.length === 0 ? (
        <Panel>
          <Txt color={HEX.ash} style={styles.empty}>
            {hasActiveFilters(activeFilters) ? 'Nada encontrado' : 'Toque em + para começar'}
          </Txt>
        </Panel>
      ) : (
        <TransactionList
          categories={categories}
          onDelete={onDeleteTransaction}
          onEdit={onEditTransaction}
          showFinancialValues={showFinancialValues}
          transactions={transactions}
        />
      )}
    </View>
  );
}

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
