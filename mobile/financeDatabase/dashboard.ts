import { getDatabase } from './connection';
import { monthKey } from '../financeDate';
import type {
  Analytics,
  Dashboard,
  Summary,
  Transaction,
} from './types';

type Totals = {
  incomeCents: number;
  expenseCents: number;
  transactionCount: number;
};

type MonthlyTotals = Pick<Totals, 'incomeCents' | 'expenseCents'>;

const HISTORY_MONTHS = 6;

type PreviousMonthTotals = {
  expenseCents: number;
};

export async function loadDashboard(selectedMonth = new Date()): Promise<Dashboard> {
  const database = await getDatabase();
  const monthStart = new Date(
    selectedMonth.getFullYear(),
    selectedMonth.getMonth(),
    1,
  );
  const nextMonthStart = new Date(monthStart);
  nextMonthStart.setMonth(nextMonthStart.getMonth() + 1);
  const previousMonthStart = new Date(monthStart);
  previousMonthStart.setMonth(previousMonthStart.getMonth() - 1);

  const historyStart = new Date(monthStart);
  historyStart.setMonth(historyStart.getMonth() - (HISTORY_MONTHS - 1));

  const [transactions, totals, monthlyTotals, categoryExpenses, previousMonthTotals, historyRows] =
    await Promise.all([
      database.getAllAsync<Transaction>(`
        SELECT id, title, amount_cents AS amountCents, kind, category, created_at AS createdAt
        FROM transactions
        ORDER BY created_at DESC, id DESC
        LIMIT 50
      `),
      database.getFirstAsync<Totals>(`
        SELECT
          COALESCE(SUM(CASE WHEN kind = 'income' THEN amount_cents ELSE 0 END), 0) AS incomeCents,
          COALESCE(SUM(CASE WHEN kind = 'expense' THEN amount_cents ELSE 0 END), 0) AS expenseCents,
          COUNT(*) AS transactionCount
        FROM transactions
      `),
      database.getFirstAsync<MonthlyTotals>(
        `SELECT
          COALESCE(SUM(CASE WHEN kind = 'income' THEN amount_cents ELSE 0 END), 0) AS incomeCents,
          COALESCE(SUM(CASE WHEN kind = 'expense' THEN amount_cents ELSE 0 END), 0) AS expenseCents
        FROM transactions
        WHERE created_at >= ? AND created_at < ?`,
        monthStart.toISOString(),
        nextMonthStart.toISOString(),
      ),
      database.getAllAsync<Analytics['categoryExpenses'][number]>(
        `SELECT
           t.category,
           COALESCE(c.icon, 'other') AS icon,
           COALESCE(c.color, '#8E9386') AS color,
           SUM(t.amount_cents) AS expenseCents
         FROM transactions t
         LEFT JOIN categories c ON c.name = t.category
         WHERE t.kind = 'expense' AND t.created_at >= ? AND t.created_at < ?
         GROUP BY t.category, c.icon, c.color
         ORDER BY expenseCents DESC, t.category ASC`,
        monthStart.toISOString(),
        nextMonthStart.toISOString(),
      ),
      database.getFirstAsync<PreviousMonthTotals>(
        `SELECT COALESCE(SUM(amount_cents), 0) AS expenseCents
         FROM transactions
         WHERE kind = 'expense' AND created_at >= ? AND created_at < ?`,
        previousMonthStart.toISOString(),
        monthStart.toISOString(),
      ),
      database.getAllAsync<Analytics['history'][number]>(
        `SELECT
           strftime('%Y-%m', created_at, 'localtime') AS month,
           SUM(CASE WHEN kind = 'income' THEN amount_cents ELSE 0 END) AS incomeCents,
           SUM(CASE WHEN kind = 'expense' THEN amount_cents ELSE 0 END) AS expenseCents
         FROM transactions
         WHERE created_at >= ? AND created_at < ?
         GROUP BY month`,
        historyStart.toISOString(),
        nextMonthStart.toISOString(),
      ),
    ]);

  if (!totals || !monthlyTotals || !previousMonthTotals) {
    throw new Error('Não foi possível calcular o resumo financeiro local.');
  }

  const xp = totals.transactionCount * 10;

  const summary: Summary = {
    balanceCents: totals.incomeCents - totals.expenseCents,
    incomeCents: monthlyTotals.incomeCents,
    expenseCents: monthlyTotals.expenseCents,
    xp,
    level: Math.floor(xp / 100) + 1,
    xpIntoLevel: xp % 100,
    xpToNextLevel: 100,
    transactionCount: totals.transactionCount,
  };
  // Meses sem lançamento também aparecem no gráfico, zerados.
  const history = Array.from({ length: HISTORY_MONTHS }, (_, index) => {
    const month = monthKey(
      new Date(historyStart.getFullYear(), historyStart.getMonth() + index, 1),
    );
    return historyRows.find((row) => row.month === month)
      ?? { month, incomeCents: 0, expenseCents: 0 };
  });

  const analytics: Analytics = {
    history,
    categoryExpenses,
    previousMonthExpenseCents: previousMonthTotals.expenseCents,
  };

  return { transactions, summary, analytics };
}
