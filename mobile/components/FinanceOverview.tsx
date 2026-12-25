import { ActivityIndicator, StyleSheet, View } from 'react-native';
import type {
  Category,
  Summary,
  Transaction,
  TransactionFilters as TransactionFilterValues,
} from '../financeDatabase';
import { formatFinancialValue } from '../financeFormat';
import { HEX } from '../theme';
import { HeroArt } from './HeroArt';
import { MetricCard } from './MetricCard';
import { TransactionRow } from './TransactionRow';
import { TransactionFilters } from './TransactionFilters';
import { Btn, HazardStripes, Panel, SectionTitle, SegmentBar, Txt } from './ui';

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
    <View style={styles.page}>
      <Panel index="/01" title="Saldo atual">
        <HeroArt />
        <Txt
          adjustsFontSizeToFit
          color={summary.balanceCents < 0 ? HEX.alert : HEX.bone}
          numberOfLines={1}
          size={36}
          weight="bold"
          style={styles.balance}
        >
          {formatFinancialValue(summary.balanceCents, showFinancialValues)}
        </Txt>
        <Txt color={HEX.acid} size={11}>Entradas menos saídas, desde o início.</Txt>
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

      <Panel index="/02" title="Status do sistema">
        <View style={styles.statusLine}>
          <Txt color={HEX.ash} size={11}>NÍVEL_DE_ACESSO</Txt>
          <Txt color={HEX.acid} size={11} weight="bold">
            {String(summary.level).padStart(2, '0')}
          </Txt>
        </View>
        <View style={styles.statusLine}>
          <Txt color={HEX.ash} size={11}>DADOS_SINCRONIZADOS</Txt>
          <Txt size={11} weight="bold">{summary.xp} bits</Txt>
        </View>
        <SegmentBar percentage={(summary.xpIntoLevel / summary.xpToNextLevel) * 100} />
        <Txt color={HEX.ash} size={10} style={styles.statusHint}>
          Cada lançamento vale 10 bits. Faltam {summary.xpToNextLevel - summary.xpIntoLevel} para o próximo nível.
        </Txt>
      </Panel>

      <View style={styles.history}>
        <SectionTitle index="/03" title="Registro de transações" />
        <TransactionFilters
          categories={categories}
          activeFilters={activeFilters}
          onApply={onApplyFilters}
        />

        {error ? <Txt color={HEX.alert} style={styles.error}>{error}</Txt> : null}
        {filtering ? (
          <ActivityIndicator color={HEX.acid} style={styles.loader} />
        ) : transactions.length === 0 ? (
          <Panel>
            <Txt weight="bold">
              {hasActiveFilters(activeFilters)
                ? '> nenhum registro encontrado'
                : '> sem registros ainda_'}
            </Txt>
            <Txt color={HEX.ash} size={12} style={styles.emptyHint}>
              {hasActiveFilters(activeFilters)
                ? 'Ajuste os filtros da busca e tente novamente.'
                : 'Toque em Novo lançamento para registrar uma entrada ou saída.'}
            </Txt>
          </Panel>
        ) : (
          <View style={styles.list}>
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
          </View>
        )}
      </View>

      <View style={styles.footer}>
        <HazardStripes />
        <Txt color={HEX.acid} size={10} weight="medium" style={styles.footerText}>
          &gt; DADOS SALVOS NESTE APARELHO_
        </Txt>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    gap: 12,
    paddingTop: 14,
  },
  balance: {
    marginTop: 12,
  },
  cta: {
    marginTop: 18,
  },
  metrics: {
    flexDirection: 'row',
    gap: 12,
  },
  statusLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  statusHint: {
    marginTop: 10,
  },
  history: {
    marginTop: 14,
  },
  error: {
    marginBottom: 12,
  },
  loader: {
    marginVertical: 24,
  },
  emptyHint: {
    marginTop: 8,
  },
  list: {
    gap: 8,
  },
  footer: {
    gap: 10,
    marginTop: 16,
  },
  footerText: {
    textAlign: 'center',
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
